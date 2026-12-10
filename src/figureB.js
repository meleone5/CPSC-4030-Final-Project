// ================
// === FIGURE B ===
// ================

import { figureBDimensions } from "./dimensions.js"
import {
    getCellType,
    getColorFromCellType,
    getDisplacementByFrame,
    groupByFrame,
} from "./utils.js"
import { d3, debugBox, debugColor } from "./debug.js"

const xAccessor = (d) => +d.frame_t
const yAccessor = (d) => +d.DISPLACEMENT

const lines = new Map()
const linesAvg = new Map()

export function figureB(dataset, dashboard) {
    const svg = dashboard
        .append("svg")
        .attr("width", figureBDimensions.width)
        .attr("height", figureBDimensions.height)
        .attr("y", figureBDimensions.y)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureBDimensions)

    svg.append("text")
        .attr("x", 12)
        .attr("y", 14)
        .attr("font-size", 13)
        .attr("font-weight", "bold")
        .text("Average Cell Displacement per Frame")

    let i = 0
    for (const [cellName, cellLines] of Object.entries(dataset)) {
        if (cellName === "summary") continue

        const aggregateCellLine = Object.values(cellLines).flat()
        const aggregateDisplacementByFrame = getDisplacementByFrame(
            groupByFrame(aggregateCellLine),
        )

        const xScale = d3
            .scaleLinear()
            .domain([0, 384])
            .range([figureBDimensions.left, figureBDimensions.right])

        const height = (figureBDimensions.height * 15) / 16
        const offsetY = 20

        const bottom =
            (height / 4) * i +
            height / 4 -
            figureBDimensions.padding.bottom +
            offsetY
        const top = (height / 4) * i + figureBDimensions.padding.top + offsetY
        const yScale = d3
            .scaleLinear()
            .domain(getMinMaxDisplacement(cellLines, yAccessor))
            .range([bottom, top])

        const xAccessorScale = (d) => xScale(xAccessor(d))
        const yAccessorScale = (d) => yScale(yAccessor(d))

        svg.append("rect")
            .attr("y", (height / 4) * i + offsetY)
            .attr("width", "100%")
            .attr("height", height / 4 + offsetY)
            .attr("fill", i % 2 === 0 ? "#f1f5f9" : "#e6eaed")
            .attr("opacity", 1)

        const line = d3.line().x(xAccessorScale).y(yAccessorScale)

        for (const [lineName, data] of Object.entries(cellLines)) {
            const displacement = getDisplacementByFrame(groupByFrame(data))
            const opacity = 1 / Object.keys(cellLines).length
            const lineSvg = svg
                .append("path")
                .attr("d", line(displacement))
                .attr("stroke", getColorFromCellType(cellName))
                .attr("stroke-width", 2)
                .attr("opacity", opacity)
                .attr("fill", "none")

            lines.set(`${cellName}-${lineName}`, {
                svg: lineSvg,
                opacity: opacity,
            })
        }

        const avgLine = svg
            .append("path")
            .attr("d", line(aggregateDisplacementByFrame))
            .attr("stroke", getColorFromCellType(cellName))
            .attr("stroke-width", 2)
            .attr("fill", "none")

        linesAvg.set(cellName, avgLine)

        const offsetX = 10
        const offsetYT = 44

        svg.append("text")
            .attr("x", offsetX)
            .attr("y", (height / 4) * i + offsetY + offsetYT)
            .attr("font-size", 12)
            .text("Aggregate")
        svg.append("text")
            .attr("x", offsetX)
            .attr("y", (height / 4) * i + offsetY + offsetYT + 16)
            .attr("font-size", 12)
            .text("Displacement")
        svg.append("foreignObject")
            .attr("x", offsetX + 75)
            .attr("y", (height / 4) * i + offsetY + offsetYT + 2)
            .attr("width", 30)
            .attr("height", 30)
            .append("xhtml:div")
            .append("input")
            .attr("type", "checkbox")
            .property("checked", true)
            .on("change", (e) => {
                const checked = d3.select(e.currentTarget).property("checked")
                linesAvg
                    .get(cellName)
                    .attr(
                        "stroke",
                        checked
                            ? getColorFromCellType(cellName)
                            : "transparent",
                    )
            })
        svg.append("text")
            .attr("x", ((height / 4) * i + offsetY + offsetYT) * -1 - 40)
            .attr("y", 120)
            .attr("font-size", 12)
            .attr("transform", "rotate(-90)")
            .text("Displacement")

        const xAxisGen = d3.axisBottom(xScale)
        svg.append("g")
            .call(xAxisGen)
            .style("transform", `translateY(${bottom}px)`)

        const yAxisGen = d3.axisLeft(yScale).ticks(3)
        svg.append("g")
            .call(yAxisGen)
            .style("transform", `translateX(${figureBDimensions.left}px)`)

        const selected = svg
            .append("rect")
            .attr("x", 0)
            .attr("y", top)
            .attr("width", 0)
            .attr("height", bottom - top)
            .attr("fill", "#7777774D")
            .attr("pointer-events", "none")

        const brush = d3
            .brushX()
            .extent([
                [figureBDimensions.left, bottom],
                [figureBDimensions.right, (height / 4) * (i + 1)],
            ])
            .on("start brush end", ({ selection, sourceEvent }) => {
                if (!sourceEvent) return
                if (!selection) {
                    globalThis.clearFrameRange(brush)
                    return
                }
                const [x0, x1] = selection.map(xScale.invert)
                globalThis.updateFrameRange([x0, x1], brush)
                selected
                    .attr("x", xScale(x0))
                    .attr("width", xScale(x1) - xScale(x0))
            })

        const brushGroup = svg.append("g").attr("class", "brush").call(brush)

        globalThis.updateFrameRangeMethods.push(function (range, callingBrush) {
            if (brush === callingBrush) return
            brush.move(brushGroup, [xScale(range[0]), xScale(range[1])])
            selected
                .attr("x", xScale(range[0]))
                .attr("width", xScale(range[1]) - xScale(range[0]))
        })
        globalThis.clearFrameRangeMethods.push(function (callingBrush) {
            selected.attr("width", 0)
            if (brush === callingBrush) return
            brush.move(brushGroup, null)
        })
        i++
    }

    globalThis.onHoverMethods.push(function (hoverEvent) {
        if (hoverEvent.hover) {
            for (const [lineage, line] of lines) {
                if (!globalThis.getLineageStatus(lineage))
                    line.svg.attr("opacity", line.opacity)
            }
            lines.get(hoverEvent.lineage).svg.attr("opacity", 1)
            linesAvg.get(getCellType(hoverEvent.lineage)).attr("opacity", 0)
        } else {
            let allFalse = true
            for (const [lineage] of lines) {
                allFalse = allFalse && !globalThis.getLineageStatus(lineage)
            }
            if (allFalse) {
                for (const [, line] of lines) {
                    line.svg.attr("opacity", line.opacity)
                }
            } else {
                if (!globalThis.getLineageStatus(hoverEvent.lineage)) {
                    const line = lines.get(hoverEvent.lineage)
                    line.svg.attr("opacity", line.opacity)
                }
            }
            for (const [cellName, cellLines] of Object.entries(dataset)) {
                if (cellName === "summary") continue
                let allFalse = true
                for (const lineName of Object.keys(cellLines)) {
                    const lineage = `${cellName}-${lineName}`
                    allFalse = allFalse && !globalThis.getLineageStatus(lineage)
                }
                if (allFalse) {
                    linesAvg.get(cellName).attr("opacity", 1)
                }
            }
        }
    })
}

function getMinMaxDisplacement(cellLines, yAccessor) {
    let min = Infinity
    let max = -Infinity
    for (const [, data] of Object.entries(cellLines)) {
        const displacements = getDisplacementByFrame(groupByFrame(data))
        const thisMin = d3.min(displacements, yAccessor)
        const thisMax = d3.max(displacements, yAccessor)
        if (thisMin < min) min = thisMin
        if (thisMax > max) max = thisMax
    }
    return [min, max]
}
