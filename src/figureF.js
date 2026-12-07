// ================
// === FIGURE F ===
// ================

import { figureFDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getCellLineages } from "./utils.js"

export function figureF(dataset, dashboard) {
    const lineages = getCellLineages(
        dataset.filter((d) => +d.track_id === 1592),
    )

    const xAccessor = (d) => d.x
    const yAccessor = (d) => d.y

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(lineages, xAccessor)])
        .range([figureFDimensions.left, figureFDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(lineages, yAccessor)])
        .range([figureFDimensions.top, figureFDimensions.bottom])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureFDimensions.width)
        .attr("height", figureFDimensions.height)
        .attr("x", figureFDimensions.x)
        .attr("y", figureFDimensions.y)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureFDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    const lineageGroups = Object.groupBy(lineages, (d) => d.lineage)
    for (const segment of Object.values(lineageGroups)) {
        svg.append("path")
            .attr("d", line(segment))
            .attr("stroke", "steelblue")
            .attr("stroke-width", 2)
            .attr("fill", "none")
    }

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureFDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureFDimensions.left}px)`)
}
