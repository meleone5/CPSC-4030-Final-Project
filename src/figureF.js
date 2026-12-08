// ================
// === FIGURE F ===
// ================

import { figureFDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getCellLineages } from "./utils.js"

export function figureF(dataset, dashboard) {
    const lineages = getCellLineages(dataset.MCF10A.FLD_102)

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
        .attr("width", figureFDimensions.width)
        .attr("height", figureFDimensions.height)
        .attr("x", figureFDimensions.x)
        .attr("y", figureFDimensions.y)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureFDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    const groups = Object.groupBy(lineages, (d) => d.lineage)
    drawSegments(groups, svg, line)

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureFDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureFDimensions.left}px)`)

    globalThis.updateFrameRangeMethods.push(function (range) {
        svg.selectAll(".segmentPath").remove()

        if (range[0] === range[1]) {
            drawSegments(groups, svg, line)
            return
        }

        const rangeI = [Math.round(range[0]), Math.round(range[1])]

        drawFSegments(groups, rangeI, svg, line, xAccessorScale, yAccessorScale)
    })
}

function drawSegments(lineageGroups, svg, line) {
    const allFalse = globalThis.allFalse()
    for (const segment of Object.values(lineageGroups)) {
        if (segment.length === 0) continue
        drawSegment(svg, segment, line, allFalse)
    }
}

function drawFSegments(lineageGroups, rangeInt, svg, line, x, y) {
    const allFalse = globalThis.allFalse()
    for (const segment of Object.values(lineageGroups)) {
        const fSegment = filterRange(segment, rangeInt)
        if (fSegment.length === 0) continue

        drawSegment(svg, fSegment, line, allFalse)

        drawSegmentHead(svg, fSegment, line, x, y, allFalse)
    }
}

function drawSegment(svg, segment, line, allFalse) {
    const lineage = segment[0].origin
    const status = globalThis.getLineage(lineage)
    if (!status && !allFalse) return
    svg.append("path")
        .attr("class", `segmentPath ${lineage}`)
        .attr("d", line(segment))
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("opacity", 1)
        .attr("original-opacity", 0)
        .attr("all-false-opacity", 1)
        .attr("fill", "none")
}

function drawSegmentHead(svg, segment, line, x, y, allFalse) {
    const lineage = segment[0].origin
    const status = globalThis.getLineage(lineage)
    if (!status && !allFalse) return
    const last = segment[segment.length - 1]
    svg.append("text")
        .attr("class", `segmentPath ${lineage}`)
        .attr("x", x(last))
        .attr("y", y(last))
        .attr("transform", `rotate(${last.ANGLE_DEG}, ${x(last)}, ${y(last)})`)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "central")
        .attr("opacity", 1)
        .attr("original-opacity", 0)
        .attr("all-false-opacity", 1)
        .text(getSymbol(last))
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
