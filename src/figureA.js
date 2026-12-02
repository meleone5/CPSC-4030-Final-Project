// ================
// === FIGURE A ===
// ================

import { figureADimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureA(dataset, dashboard) {
    const xAccessor = (d) => +d.frame_t
    const yAccessor = (d) => +d.cells

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, xAccessor)])
        .range([figureADimensions.left, figureADimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, yAccessor)])
        .range([figureADimensions.bottom, figureADimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureADimensions.width)
        .attr("height", figureADimensions.height)

    debugColor(svg, "#DDDDDD")
    debugBox(dashboard, figureADimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    svg.append("path")
        .attr("d", line(dataset))
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("fill", "none")

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureADimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureADimensions.left}px)`)
}
