// ================
// === FIGURE F ===
// ================

import {
    dimensions,
    figureEDimensions,
    figureFDimensions,
} from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureF(dataset, dashboard) {
    let datasetLineage1592 = dataset.filter((d) => +d.track_id === 1592)

    const xAccessor = (d) => +d.position_x_t
    const yAccessor = (d) => +d.position_y_t

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetLineage1592, xAccessor)])
        .range([figureFDimensions.left, figureFDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetLineage1592, yAccessor)])
        .range([figureFDimensions.top, figureFDimensions.bottom])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureFDimensions.width)
        .attr("height", figureFDimensions.height)
        .attr("x", figureEDimensions.width)
        .attr("y", dimensions.height - figureFDimensions.height)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureFDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    const segmentPaths = Object.groupBy(datasetLineage1592, (d) => d.seg_id)
    for (const array of Object.values(segmentPaths)) {
        svg.append("path")
            .attr("d", line(array))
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
