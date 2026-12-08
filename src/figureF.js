// ================
// === FIGURE F ===
// ================

import { figureFDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getCellLineages } from "./utils.js"

export function figureF(dataset, dashboard) {
    const lineages = getCellLineages(dataset)

    const xAccessor = (d) => d.x
    const yAccessor = (d) => d.y

    const xScale = d3
        .scaleLinear()
        .domain([0, 1226.5])
        .range([figureFDimensions.left, figureFDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, 903.5])
        .range([figureFDimensions.top, figureFDimensions.bottom])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("id", "figureF")
        .attr("width", figureFDimensions.width)
        .attr("height", figureFDimensions.height)
        .attr("x", figureFDimensions.x)
        .attr("y", figureFDimensions.y)

    svg.append("text")
        .attr("x", 10)
        .attr("y", 18)
        .attr("font-size", 13)
        .attr("font-weight","bold")
        .text(`Spatial Trajectories: ${dataset[0].lineage}`)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureFDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    const lineageGroups = Object.groupBy(lineages, (d) => d.lineage)
    for (const segment of Object.values(lineageGroups)) {
        svg.append("path")
            .attr("class", "segmentPath")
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

    //globalThis.updateFrameRangeMethods.push(function (range) {
    function updatePaths(range){    
        svg.selectAll(".segmentPath").remove()

        if (!range) {
            for (const segment of Object.values(lineageGroups)) {
                svg.append("path")
                    .attr("class", "segmentPath")
                    .attr("d", line(segment))
                    .attr("stroke", "steelblue")
                    .attr("stroke-width", 2)
                    .attr("fill", "none")
            }
            return
        }

        const rangeInt = [Math.round(range[0]), Math.round(range[1])]

        for (const segment of Object.values(lineageGroups)) {
            const fSegment = filterRange(segment, rangeInt)
            if (fSegment.length === 0) continue
            const last = fSegment[fSegment.length - 1]

            svg.append("path")
                .attr("class", "segmentPath")
                .attr("d", line(fSegment))
                .attr("stroke", "steelblue")
                .attr("stroke-width", 2)
                .attr("fill", "none")

            svg.append("text")
                .attr("class", "segmentPath")
                .attr("x", xAccessorScale(last))
                .attr("y", yAccessorScale(last))
                .attr(
                    "transform",
                    `rotate(${last.ANGLE_DEG}, ${xAccessorScale(last)}, ${yAccessorScale(last)})`,
                )
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "central")
                .text(getSymbol(last))
        }
    }

    globalThis.updateFrameRangeMethods.push(updatePaths)
    globalThis.clearFrameRangeMethods.push(() => {
        updatePaths(null)
    })
}

function filterRange(segment, rangeInt) {
    return segment.filter(
        (d) => +d.frame_t >= rangeInt[0] && +d.frame_t <= rangeInt[1],
    )
}

function getSymbol(last) {
    switch (last.status) {
        case "divided":
            return "+"
        case "no_future":
            return "⨯"
        default:
            return "•"
    }
}
