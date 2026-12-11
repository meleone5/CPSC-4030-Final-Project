import { summaryDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getColorFromCellType } from "./utils.js"

let xAccessor = (d) => +d.all_cells
const yAccessor = (d) => `${d.cell_line}-${d.fld}`

const summaryBars = new Map()

export function summary(dataset, dashboard) {
    const colorAccessor = (d) => getColorFromCellType(d.cell_line)

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, xAccessor)])
        .range([summaryDimensions.left, summaryDimensions.right])

    const lineages = dataset.map(yAccessor)
    const yScale = d3
        .scaleBand()
        .domain(lineages)
        .range([summaryDimensions.top, summaryDimensions.bottom])
        .padding(0.2)

    const yScaleBacking = yScale.copy().padding(-0.01)

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    for (const lineage of lineages) {
        globalThis.setLineageStatus(lineage, false)
    }

    globalThis.updateFrameRange([0, 0], null)

    const svg = dashboard
        .append("svg")
        .attr("width", summaryDimensions.width)
        .attr("height", summaryDimensions.height)

    debugColor(svg, "#f1f5f9")
    debugBox(svg, summaryDimensions)

    svg.append("text")
        .attr("x", 12)
        .attr("y", 24)
        .attr("font-size", 24)
        .attr("font-weight", "bold")
        .text("Video Sequences")

    const width = 178
    const sortOptions = [
        "A-Z",
        "Z-A",
        "Count (Descending)",
        "Count (Ascending)",
    ]
    const sortDropdown = svg
        .append("foreignObject")
        .attr("x", summaryDimensions.right - width + 1)
        .attr("y", 2)
        .attr("width", width)
        .attr("height", 50)
        .append("xhtml:select")
        .attr("id", "sort-lineage-dropdown")

    sortDropdown
        .selectAll("option")
        .data(sortOptions)
        .enter()
        .append("option")
        .attr("value", (d) => d)
        .text((d) => d)

    svg.append("text")
        .attr("x", summaryDimensions.right - width - 40)
        .attr("y", 21)
        .attr("font-size", 16)
        .text("Sort:")

    const dataOptions = ["Cell Count", "Track Count", "Divisions Count"]
    const dataDropdown = svg
        .append("foreignObject")
        .attr("x", summaryDimensions.right - width - 400)
        .attr("y", 2)
        .attr("width", width)
        .attr("height", 50)
        .append("xhtml:select")
        .attr("id", "sort-lineage-dropdown")

    dataDropdown
        .selectAll("option")
        .data(dataOptions)
        .enter()
        .append("option")
        .attr("value", (d) => d)
        .text((d) => d)

    svg.append("text")
        .attr("x", summaryDimensions.right - width - 475)
        .attr("y", 21)
        .attr("font-size", 16)
        .text("Compare:")

    let backingBars = svg
        .append("g")
        .selectAll("rect")
        .data(dataset)
        .enter()
        .append("rect")
        .attr("x", summaryDimensions.left)
        .attr(
            "y",
            (d) =>
                yScale(yAccessor(d)) - (yScale.step() - yScale.bandwidth()) / 2,
        )
        .attr("width", (d) => xAccessorScale(d) - summaryDimensions.left)
        .attr("height", yScaleBacking.bandwidth())
        .attr("fill", "transparent")
        .attr("cursor", "pointer")
        .on("mouseover", mouseOver)
        .on("mouseout", mouseOut)
        .on("click", click)

    let bars = svg
        .append("g")
        .selectAll("rect")
        .data(dataset)
        .enter()
        .append("rect")
        .each(function (d) {
            summaryBars.set(yAccessor(d), d3.select(this))
        })
        .attr("x", summaryDimensions.left)
        .attr("y", yAccessorScale)
        .attr("width", (d) => xAccessorScale(d) - summaryDimensions.left)
        .attr("height", yScale.bandwidth())
        .attr("fill", colorAccessor)
        .attr("stroke", "black")
        .attr("stroke-width", 0)
        .attr("pointer-events", "none")

    let text = svg
        .append("g")
        .selectAll("text")
        .data(dataset)
        .enter()
        .append("text")
        .attr("x", xAccessorScale)
        .attr("y", yAccessorScale)
        .attr("text-anchor", "end")
        .attr("dominant-baseline", "hanging")
        .attr("font-size", 10)
        .attr("font-family", "sans-serif")
        //.attr("font-weight", "bold")
        .attr("pointer-events", "none")
        .text(xAccessor)

    const xAxisGen = d3.axisBottom(xScale)
    let xAxis = svg
        .append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${summaryDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    let yAxis = svg
        .append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${summaryDimensions.left}px)`)

    sortDropdown.on("change", (event) => {
        const collator = new Intl.Collator(undefined, {
            numeric: true,
            sensitivity: "base",
        })
        let newDomain = null
        switch (event.target.value) {
            case "A-Z":
                newDomain = d3.sort(lineages, collator.compare)
                break
            case "Z-A":
                newDomain = d3.sort(lineages, (a, b) => collator.compare(b, a))
                break
            case "Count (Ascending)":
                newDomain = d3.sort(dataset, xAccessor).map(yAccessor)
                break
            case "Count (Descending)":
                newDomain = d3
                    .sort(dataset, (a, b) => xAccessor(b) - xAccessor(a))
                    .map(yAccessor)
                break
        }
        yScale.domain(newDomain)
        yAxis.transition().call(yAxisGen)
        bars.transition().attr("y", yAccessorScale)
        text.transition().attr("y", yAccessorScale)
        backingBars
            .transition()
            .attr(
                "y",
                (d) =>
                    yScale(yAccessor(d)) -
                    (yScale.step() - yScale.bandwidth()) / 2,
            )
    })

    dataDropdown.on("change", (event) => {
        switch (event.target.value) {
            case "Cell Count":
                xAccessor = (d) => +d.all_cells
                break
            case "Track Count":
                xAccessor = (d) => +d.tracks
                break
            case "Divisions Count":
                xAccessor = (d) => +d.divisions
                break
        }
        xScale.domain([0, d3.max(dataset, xAccessor)])
        xAxis.transition().call(xAxisGen)

        backingBars.remove()
        bars.remove()
        text.remove()
        yAxis.remove()

        backingBars = svg
            .append("g")
            .selectAll("rect")
            .data(dataset)
            .enter()
            .append("rect")
            .attr("x", summaryDimensions.left)
            .attr(
                "y",
                (d) =>
                    yScale(yAccessor(d)) -
                    (yScale.step() - yScale.bandwidth()) / 2,
            )
            .attr("width", (d) => xAccessorScale(d) - summaryDimensions.left)
            .attr("height", yScaleBacking.bandwidth())
            .attr("fill", "transparent")
            .attr("cursor", "pointer")
            .on("mouseover", mouseOver)
            .on("mouseout", mouseOut)
            .on("click", click)

        bars = svg
            .append("g")
            .selectAll("rect")
            .data(dataset)
            .enter()
            .append("rect")
            .each(function (d) {
                summaryBars.set(yAccessor(d), d3.select(this))
            })
            .attr("x", summaryDimensions.left)
            .attr("y", yAccessorScale)
            .attr("width", (d) => xAccessorScale(d) - summaryDimensions.left)
            .attr("height", yScale.bandwidth())
            .attr("fill", colorAccessor)
            .attr("stroke", "black")
            .attr("stroke-width", 0)
            .attr("pointer-events", "none")

        text = svg
            .append("g")
            .selectAll("text")
            .data(dataset)
            .enter()
            .append("text")
            .attr("x", xAccessorScale)
            .attr("y", yAccessorScale)
            .attr("text-anchor", "end")
            .attr("dominant-baseline", "hanging")
            .attr("font-size", 10)
            .attr("font-family", "sans-serif")
            //.attr("font-weight", "bold")
            .attr("pointer-events", "none")
            .text(xAccessor)

        yAxis = svg
            .append("g")
            .call(yAxisGen)
            .style("transform", `translateX(${summaryDimensions.left}px)`)

        const collator = new Intl.Collator(undefined, {
            numeric: true,
            sensitivity: "base",
        })
        let newDomain = null
        switch (sortDropdown.property("value")) {
            case "A-Z":
                newDomain = d3.sort(lineages, collator.compare)
                break
            case "Z-A":
                newDomain = d3.sort(lineages, (a, b) => collator.compare(b, a))
                break
            case "Count (Ascending)":
                newDomain = d3.sort(dataset, xAccessor).map(yAccessor)
                break
            case "Count (Descending)":
                newDomain = d3
                    .sort(dataset, (a, b) => xAccessor(b) - xAccessor(a))
                    .map(yAccessor)
                break
        }
        yScale.domain(newDomain)
        yAxis.call(yAxisGen)
        bars.attr("y", yAccessorScale)
        text.attr("y", yAccessorScale)
        backingBars.attr(
            "y",
            (d) =>
                yScale(yAccessor(d)) - (yScale.step() - yScale.bandwidth()) / 2,
        )
    })

    globalThis.onHoverMethods.push(function (hoverEvent) {
        if (hoverEvent.hover) {
            summaryBars.get(hoverEvent.lineage).attr("stroke-width", 2)
        } else {
            if (!globalThis.getLineageStatus(hoverEvent.lineage)) {
                summaryBars.get(hoverEvent.lineage).attr("stroke-width", 0)
            }
        }
    })
}

function mouseOver(event, d) {
    globalThis.onHover({ lineage: yAccessor(d), hover: true })
}

function mouseOut(event, d) {
    globalThis.onHover({ lineage: yAccessor(d), hover: false })
}

function click(event, d) {
    globalThis.setLineageStatus(
        yAccessor(d),
        !globalThis.getLineageStatus(yAccessor(d)),
    )
}
