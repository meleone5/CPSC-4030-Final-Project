import { summaryDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getColorFromCellType } from "./utils.js"

const xAccessor = (d) => +d.all_cells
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
        "Cell Count (Descending)",
        "Cell Count (Ascending)",
    ]
    const sortDropdown = svg
        .append("foreignObject")
        .attr("x", summaryDimensions.right - width + 1)
        .attr("y", 5)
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

    const backingBars = svg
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

    const bars = svg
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

    const text = svg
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
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${summaryDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    const yAxis = svg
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
            case "Cell Count (Ascending)":
                newDomain = d3.sort(dataset, xAccessor).map(yAccessor)
                break
            case "Cell Count (Descending)":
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
