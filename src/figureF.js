// ================
// === FIGURE F ===
// ================

import { figureFDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import {
    drawX,
    getCellLineages,
    getCellType,
    getColorFromCellType,
} from "./utils.js"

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

export function figureF(dataset, dashboard) {
    const svg = dashboard
        .append("svg")
        .attr("width", figureFDimensions.width)
        .attr("height", figureFDimensions.height)
        .attr("x", figureFDimensions.x)
        .attr("y", figureFDimensions.y)

    debugColor(svg, "#e6eaed")
    debugBox(svg, figureFDimensions)

    svg.append("text")
        .attr("x", 12)
        .attr("y", 18)
        .attr("font-size", 18)
        .attr("font-weight", "bold")
        .text("Cell Trajectories")

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    for (const [cellName, cellLines] of Object.entries(dataset)) {
        if (cellName === "summary") continue
        for (const [lineName, data] of Object.entries(cellLines)) {
            const lineage = `${cellName}-${lineName}`
            const lineageSvg = svg.append("g")

            const lineages = getCellLineages(data)
            const lineageGroups = Object.values(
                Object.groupBy(lineages, (d) => d.lineage),
            )

            const updateGraph = function (range) {
                lineageSvg.selectAll("*").remove()

                if (!globalThis.getLineageStatus(lineage)) return

                if (range[0] === range[1]) {
                    drawSegments(lineageGroups, lineageSvg, line, lineage)
                    return
                }

                const rangeInt = [Math.round(range[0]), Math.round(range[1])]

                drawFSegments(
                    lineageGroups,
                    rangeInt,
                    lineageSvg,
                    line,
                    lineage,
                )
            }

            globalThis.updateFrameRangeMethods.push(updateGraph)
            globalThis.setLineageStatusMethods.push(() => {
                updateGraph(globalThis.getFrameRange())
            })
            globalThis.setTrackIdFilterMethods.push(() => {
                updateGraph(globalThis.getFrameRange())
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
    for (const segment of lineageGroups) {
        if (segment.length === 0) continue
        if (trackFilter(segment[0].track_id)) continue
        drawSegment(svg, segment, line, lineName)
    }
}

function drawFSegments(lineageGroups, rangeInt, svg, line, lineName) {
    for (const segment of lineageGroups) {
        const fSegment = filterRange(segment, rangeInt)
        if (fSegment.length === 0) continue
        if (trackFilter(fSegment[0].track_id)) continue
        drawSegment(svg, fSegment, line, lineName)
        drawSegmentHead(svg, fSegment, line, lineName)
    }
}

function filterRange(segment, rangeInt) {
    return segment.filter(
        (d) => +d.frame_t >= rangeInt[0] && +d.frame_t <= rangeInt[1],
    )
}

function trackFilter(trackId) {
    return globalThis.getTrackIdFilter()
        ? globalThis.getTrackIdFilter() !== trackId
        : false
}

function drawSegment(svg, segment, line, lineName) {
    svg.append("path")
        .attr("d", line(segment))
        .attr("stroke", getColorFromCellType(getCellType(lineName)))
        .attr("stroke-width", 2)
        .attr("fill", "none")
        .on("pointerover", (event) => {
            d3.select(event.currentTarget).attr("stroke", "black")
            d3.select("#tooltip")
                .style("visibility", "visible")
                .style("transform", "translateX(-100%)")
                .html(
                    `<strong>Lineage: ${segment[0].lineage}</strong><br/>Track: ${segment[0].track_id}<br/>${lineName}`,
                )
        })
        .on("pointermove", (event) => {
            d3.select("#tooltip")
                .style("top", `${event.pageY - 10}px`)
                .style("left", `${event.pageX - 10}px`)
        })
        .on("pointerleave", (event) => {
            d3.select("#tooltip").style("visibility", "hidden")
            d3.select(event.currentTarget).attr(
                "stroke",
                getColorFromCellType(getCellType(lineName)),
            )
        })
        .on("click", () =>
            globalThis.setTrackIdFilter(
                segment[0].track_id,
                `${segment[0].track_id}:${segment[0].lineage}|${getCellType(lineName)}:${lineName.substring(
                    lineName.lastIndexOf("-") + 1,
                    lineName.length,
                )}`,
            ),
        )
}

function drawSegmentHead(svg, segment, line, lineName) {
    const last = segment[segment.length - 1]
    getSymbol(svg, last)
}

function getSymbol(svg, last) {
    switch (last.status) {
        case "divided":
            svg.append("rect")
                .attr("x", xAccessorScale(last) - 1)
                .attr("y", yAccessorScale(last) - 4)
                .attr("width", 2)
                .attr("height", 8)
            svg.append("rect")
                .attr("x", xAccessorScale(last) - 4)
                .attr("y", yAccessorScale(last) - 1)
                .attr("width", 8)
                .attr("height", 2)
            break
        case "no_future":
            drawX(svg, xAccessorScale(last), yAccessorScale(last))
            break
        default:
            svg.append("circle")
                .attr("cx", xAccessorScale(last))
                .attr("cy", yAccessorScale(last))
                .attr("r", 2)
            break
    }
}
