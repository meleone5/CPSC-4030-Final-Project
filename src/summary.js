import { summaryDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getCellType, getColorFromCellType } from "./utils.js"

export function summary(dataset, dashboard) {
    const xAccessor = (d) => +d.all_cells
    const yAccessor = (d) => `${d.cell_line}-${d.fld}`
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

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    for (const lineage of lineages) {
        globalThis.setLineage(lineage, false)
    }

    globalThis.updateFrameRange([0, 0], null)

    const svg = dashboard
        .append("svg")
        .attr("width", summaryDimensions.width)
        .attr("height", summaryDimensions.height)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, summaryDimensions)

    const width = 200
    const sortOptions = [
        "A-Z",
        "Z-A",
        "Cell Count (Descending)",
        "Cell Count (Ascending)",
    ]
    const dropdown = svg
        .append("foreignObject")
        .attr("x", summaryDimensions.right - width)
        .attr("y", 5)
        .attr("width", width)
        .attr("height", 50)
        .append("xhtml:select")
        .attr("id", "sort-lineage-dropdown")

    dropdown
        .selectAll("option")
        .data(sortOptions)
        .enter()
        .append("option")
        .attr("value", (d) => d)
        .text((d) => d)

    const bars = svg
        .append("g")
        .selectAll("rect")
        .data(dataset)
        .enter()
        .append("rect")
        .attr("x", summaryDimensions.left)
        .attr("y", yAccessorScale)
        .attr("width", (d) => xAccessorScale(d) - summaryDimensions.left)
        .attr("height", yScale.bandwidth())
        .attr("fill", colorAccessor)
        .attr("stroke", "black")
        .attr("stroke-width", 0)
        .style("cursor", "pointer")
        .on("mouseover", function (_, d) {
            if (!globalThis.getLineage(yAccessor(d))) {
                const selected = d3.select(this).attr("selected-on") === "true"

                globalThis.setLineage(yAccessor(d), true)

                d3.select(this)
                    .attr("stroke-width", 2)
                    .attr("clear-on-out", !selected)

                console.log("mouse-over")
            }
        })
        .on("mouseout", function (_, d) {
            const clear = d3.select(this).attr("selected-on") === "true"

            const active = globalThis.getLineage(yAccessor(d))

            if (!active || (active && !clear)) {
                globalThis.setLineage(yAccessor(d), false)

                d3.select(this).attr("stroke-width", 0)

                console.log("mouse-out")
                console.log(active, clear)
            }
        })
        .on("click", function (event, d) {
            const hover = d3.select(this).attr("clear-on-out") === "true"

            if (globalThis.getLineage(yAccessor(d)) && !hover) {
                globalThis.setLineage(yAccessor(d), false)

                d3.select(this)
                    .attr("stroke-width", 0)
                    .attr("selected-on", false)

                console.log("selected-off")
            } else {
                globalThis.setLineage(yAccessor(d), true)

                d3.select(this)
                    .attr("stroke-width", 2)
                    .attr("selected-on", true)
                    .attr("clear-on-out", false)

                console.log("selected-on")
            }
        })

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

    dropdown.on("change", (event) => {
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
    })
}
