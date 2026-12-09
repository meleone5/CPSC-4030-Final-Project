// ================
// === FIGURE B ===
// ================

import { figureBDimensions } from "./dimensions.js"
import {
    getColorFromCellType,
    getDisplacementByFrame,
    groupByFrame,
} from "./utils.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureB(dataset, dashboard) {
    const xAccessor = (d) => +d.frame_t
    const yAccessor = (d) => +d.DISPLACEMENT

    const svg = dashboard
        .append("svg")
        .attr("width", figureBDimensions.width)
        .attr("height", figureBDimensions.height)
        .attr("y", figureBDimensions.y)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureBDimensions)

    svg.append("text")
        .attr("x", 10)
        .attr("y", 18)
        .attr("font-size", 13)
        .attr("font-weight", "bold")
        .text("Average Displacement Over Time")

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
            //.domain([0, d3.max(aggregateDisplacementByFrame, xAccessor)])
            .range([figureBDimensions.left, figureBDimensions.right])

        const bottom =
            (figureBDimensions.height / 4) * i +
            figureBDimensions.height / 4 -
            figureBDimensions.padding.bottom
        const top =
            (figureBDimensions.height / 4) * i + figureBDimensions.padding.top
        const yScale = d3
            .scaleLinear()
            .domain(getMinMaxDisplacement(cellLines, yAccessor))
            .range([bottom, top])

        const xAccessorScale = (d) => xScale(xAccessor(d))
        const yAccessorScale = (d) => yScale(yAccessor(d))

        svg.append("rect")
            .attr("y", (figureBDimensions.height / 4) * i)
            .attr("width", "100%")
            .attr("height", figureBDimensions.height / 4)
            .attr("fill", i % 2 === 0 ? "#f1f5f9" : "#e6eaed")
            .attr("opacity", 1)

        const line = d3.line().x(xAccessorScale).y(yAccessorScale)

        for (const [lineName, data] of Object.entries(cellLines)) {
            const displacement = getDisplacementByFrame(groupByFrame(data))
            svg.append("path")
                .attr("class", `${cellName}-${lineName} ${cellName}-AVG`)
                .attr("d", line(displacement))
                .attr("stroke", getColorFromCellType(cellName))
                .attr("stroke-width", 2)
                .attr("opacity", 1 / Object.keys(cellLines).length)
                .attr("original-opacity", 1 / Object.keys(cellLines).length)
                .attr("all-false-opacity", 1 / Object.keys(cellLines).length)
                .attr("fill", "none")
        }

        svg.append("path")
            .attr("class", `${cellName}-AVG`)
            .attr("d", line(aggregateDisplacementByFrame))
            .attr("stroke", getColorFromCellType(cellName))
            .attr("stroke-width", 2)
            .attr("opacity", 1)
            .attr("original-opacity", 1)
            .attr("all-false-opacity", 1)
            .attr("fill", "none")
        //.on("mouseover", function () {
        //    d3.select(this).attr("stroke", "black")
        //})
        //.on("mouseout", function () {
        //    d3.select(this).attr("stroke", "steelblue")
        //})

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

        const brush = d3
            .brushX()
            .extent([
                [figureBDimensions.left, bottom],
                [
                    figureBDimensions.right,
                    (figureBDimensions.height / 4) * (i + 1),
                ],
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
        globalThis.setLineageMethods.push(function () {
            const allFalse = globalThis.lineageTypeAllFalse(cellName)
            if (!allFalse) return
            d3.selectAll(`.${cellName}-AVG`).attr("opacity", function () {
                return d3.select(this).attr("original-opacity")
            })
        })
        i++
    }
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
