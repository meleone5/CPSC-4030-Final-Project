// ================
// === FIGURE C ===
// ================

import { figureCDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { constructLineageInformation } from "./utils.js"

export function figureC(dataset, dashboard) {
    const lineageInformation = constructLineageInformation(dataset)

    const xAccessor = (d) => d.length
    const yAccessor = (d) => d.displacement
    const colorAccessor = (d) => {
        switch (d.fate) {
            case "divided":
                return "#498cdb"
            case "no_future":
                return "#ed7e52"
            case "present_at_end":
                return "#3dba8d"
            default:
                console.warn(d.fate)
                return "black"
        }
    }

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(lineageInformation, xAccessor)])
        .range([figureCDimensions.left, figureCDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(lineageInformation, yAccessor)])
        .range([figureCDimensions.bottom, figureCDimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureCDimensions.width)
        .attr("height", figureCDimensions.height)
        .attr("y", figureCDimensions.y)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureCDimensions)

    svg.append("g")
        .selectAll("circle")
        .data(lineageInformation)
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
