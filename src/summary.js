import { summaryDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getColorFromCellType } from "./utils.js"

export function summary(dataset, dashboard) {
    console.log(dataset)

    const xAccessor = (d) => +d.all_cells
    const yAccessor = (d) => `${d.cell_line}:${d.fld}`
    const colorAccessor = (d) => getColorFromCellType(d.cell_line)

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, xAccessor)])
        .range([summaryDimensions.left, summaryDimensions.right])

    const lineages = dataset.map(yAccessor)
    const yScale = d3
        .scaleBand()
        .domain(lineages)
        .range([summaryDimensions.bottom, summaryDimensions.top])
        .padding(0.2)

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    for (const lineage of lineages) {
        globalThis.setLineage(lineage, false)
    }

    const svg = dashboard
        .append("svg")
        .attr("width", summaryDimensions.width)
        .attr("height", summaryDimensions.height)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, summaryDimensions)

    const dropdown = svg
        .append("foreignObject")
        .attr("x", summaryDimensions.right - 100)
        .attr("y", 10)
        .attr("width", 100)
        .attr("height", 100)
        .append("xhtml:select")
        .attr("id", "sort-lineage-dropdown")

    dropdown
        .selectAll("option")
        .data(["Option A", "Option B", "Option C"])
        .enter()
        .append("option")
        .attr("value", (d) => d)
        .text((d) => d)

    dropdown.on("change", (event) => {
        console.log(event.target.value)
    })

    svg.append("g")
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
        .on("mouseover", function (_, d) {
            if (!globalThis.getLineage(yAccessor(d)))
                d3.select(this).attr("stroke-width", 2)
        })
        .on("mouseout", function (_, d) {
            if (!globalThis.getLineage(yAccessor(d)))
                d3.select(this).attr("stroke-width", 0)
        })
        .on("click", function (event, d) {
            console.log(event)
            if (globalThis.getLineage(yAccessor(d))) {
                globalThis.setLineage(yAccessor(d), false)
                d3.select(this).attr("stroke-width", 0)
            } else {
                globalThis.setLineage(yAccessor(d), true)
                d3.select(this).attr("stroke-width", 2)
            }
        })

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${summaryDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${summaryDimensions.left}px)`)
}
