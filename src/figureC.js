// ================
// === FIGURE C ===
// ================

import {
    figureADimensions,
    figureBDimensions,
    figureCDimensions,
} from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureC(dataset, dashboard) {
    const xAccessor = (d) => +d.duration
    const yAccessor = (d) => +d.median_step
    const colorAccessor = (d) => {
        switch (d.fate) {
            case "divided":
                return "#498cdb"
            case "left / lost":
                return "#ed7e52"
            case "present at end":
                return "#3dba8d"
            default:
                console.warn(d.fate)
                return "black"
        }
    }

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, xAccessor)])
        .range([figureCDimensions.left, figureCDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, yAccessor)])
        .range([figureCDimensions.bottom, figureCDimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureCDimensions.width)
        .attr("height", figureCDimensions.height)
        .attr("y", figureADimensions.height + figureBDimensions.height)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureCDimensions)

    svg.append("g")
        .selectAll("circle")
        .data(dataset)
        .enter()
        .append("circle")
        .attr("cx", xAccessorScale)
        .attr("cy", yAccessorScale)
        .attr("r", 3)
        .attr("fill", colorAccessor)

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureCDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureCDimensions.left}px)`)
}
