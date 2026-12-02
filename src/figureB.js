// ================
// === FIGURE B ===
// ================

import { figureADimensions, figureBDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureB(dataset, dashboard) {
    let datasetExcludingLast = dataset.slice(0, -1)

    const xAccessor = (d) => +d.frame_t
    const yAccessor = (d) => +d.median_step

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetExcludingLast, xAccessor)])
        .range([figureBDimensions.left, figureBDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain(d3.extent(datasetExcludingLast, yAccessor))
        .range([figureBDimensions.bottom, figureBDimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureBDimensions.width)
        .attr("height", figureBDimensions.height)
        .attr("y", figureADimensions.height)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureBDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    svg.append("path")
        .attr("d", line(datasetExcludingLast))
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("fill", "none")

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureBDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureBDimensions.left}px)`)
}
