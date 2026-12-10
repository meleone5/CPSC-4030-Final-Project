// ================
// === FIGURE F ===
// ================

import { figureFDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getCellLineages, getCellType, getColorFromCellType } from "./utils.js"

export function figureF(dataset, dashboard) {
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

    debugColor(svg, "#e6eaed")
    debugBox(svg, figureFDimensions)

    svg.append("text")
        .attr("x", 10)
        .attr("y", 18)
        .attr("font-size", 13)
        .attr("font-weight", "bold")
    //.text(`Spatial Trajectories: ${dataset[0].lineage}`)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    for (const [cellName, cellLines] of Object.entries(dataset)) {
        if (cellName === "summary") continue
        for (const [lineName, data] of Object.entries(cellLines)) {
            const lineages = getCellLineages(data)
            const groups = Object.groupBy(lineages, (d) => d.lineage)
            //drawSegments(groups, svg, line, `${cellName}-${lineName}`)

            const updateGraph = function (range) {
                svg.selectAll(`.${cellName}-${lineName}`).remove()

                if (!globalThis.getLineageStatus(`${cellName}-${lineName}`))
                    return

                if (range[0] === range[1]) {
                    drawSegments(groups, svg, line, `${cellName}-${lineName}`)
                    return
                }

                const rangeI = [Math.round(range[0]), Math.round(range[1])]

                drawFSegments(
                    groups,
                    rangeI,
                    svg,
                    line,
                    `${cellName}-${lineName}`,
                    xAccessorScale,
                    yAccessorScale,
                )
            }

            globalThis.updateFrameRangeMethods.push(updateGraph)
            globalThis.setLineageStatusMethods.push(() => {
                const range = globalThis.getFrameRange()
                if (range[0] === -1) return
                updateGraph(range)
            })
        }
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

function drawSegments(lineageGroups, svg, line, lineName) {
    const allFalse = false
    let i = 0
    for (const segment of Object.values(lineageGroups)) {
        if (segment.length === 0) continue
        drawSegment(svg, segment, line, lineName, i, allFalse)
        i++
    }
}

function drawFSegments(lineageGroups, rangeInt, svg, line, lineName, x, y) {
    const allFalse = false
    let i = -1
    for (const segment of Object.values(lineageGroups)) {
        i++
        const fSegment = filterRange(segment, rangeInt)
        if (fSegment.length === 0) continue

        drawSegment(svg, fSegment, line, lineName, i, allFalse)

        drawSegmentHead(svg, fSegment, line, lineName, i, x, y, allFalse)
    }
}

function drawSegment(svg, segment, line, lineName, i, allFalse) {
    const status = globalThis.getLineageStatus(lineName) || allFalse
    if (!status) return
    let transparent = false
    if (globalThis.trackIdFilter !== -1) {
        transparent =
            `lineage-${segment[0].track_id}` !==
            `lineage-${globalThis.trackIdFilter}`
    }
    svg.append("path")
        .attr("id", `${lineName}-${i}`)
        .attr("class", `${lineName} lineage-${segment[0].track_id}`)
        .attr("d", line(segment))
        .attr(
            "stroke",
            transparent
                ? "transparent"
                : getColorFromCellType(getCellType(lineName)),
        )
        .attr("stroke-width", 2)
        .attr("opacity", status ? 1 : 0)
        .attr("original-opacity", 0)
        .attr("all-false-opacity", 1)
        .attr("fill", "none")
}

function drawSegmentHead(svg, segment, line, lineName, i, x, y, allFalse) {
    const status = globalThis.getLineageStatus(lineName) || allFalse
    if (!status) return
    const last = segment[segment.length - 1]
    let transparent = false
    if (globalThis.trackIdFilter !== -1) {
        transparent =
            `lineage-${segment[0].track_id}` !==
            `lineage-${globalThis.trackIdFilter}`
    }
    svg.append("text")
        .attr("class", `${lineName}`)
        .attr("x", x(last))
        .attr("y", y(last))
        .attr("transform", `rotate(${last.ANGLE_DEG}, ${x(last)}, ${y(last)})`)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "central")
        .attr("fill", transparent ? "transparent" : "black")
        .attr("opacity", status ? 1 : 0)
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
