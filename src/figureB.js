// ================
// === FIGURE B ===
// ================

import { figureBDimensions } from "./dimensions.js"
import { getDisplacementByFrame, groupByFrame } from "./utils.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureB(dataset, dashboard) {
    const displacementByFrame = getDisplacementByFrame(groupByFrame(dataset))

    const xAccessor = (d, i) => i + 1
    const yAccessor = (d) => +d.displacement

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(displacementByFrame, xAccessor)])
        .range([figureBDimensions.left, figureBDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain(d3.extent(displacementByFrame, yAccessor))
        .range([figureBDimensions.bottom, figureBDimensions.top])

    const xAccessorScale = (d, i) => xScale(xAccessor(d, i))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureBDimensions.width)
        .attr("height", figureBDimensions.height)
        .attr("y", figureBDimensions.y)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureBDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    svg.append("path")
        .attr("d", line(displacementByFrame))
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
