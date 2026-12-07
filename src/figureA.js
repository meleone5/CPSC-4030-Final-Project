// ================
// === FIGURE A ===
// ================

import { figureADimensions } from "./dimensions.js"
import { groupByFrame } from "./utils.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureA(dataset, dashboard) {
    const datasetByFrame = groupByFrame(dataset)

    const xAccessor = (d, i) => i + 1
    const yAccessor = (d) => d.length

    const xScale = d3
        .scaleLinear()
        .domain(d3.extent(datasetByFrame, xAccessor))
        .range([figureADimensions.left, figureADimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetByFrame, yAccessor)])
        .range([figureADimensions.bottom, figureADimensions.top])

    const xAccessorScale = (d, i) => xScale(xAccessor(d, i))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureADimensions.width)
        .attr("height", figureADimensions.height)

    debugColor(svg, "#DDDDDD")
    debugBox(dashboard, figureADimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    svg.append("path")
        .attr("d", line(datasetByFrame))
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
