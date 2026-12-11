// ================
// === FIGURE B ===
// ================

import { figureBDimensions } from "./dimensions.js"
import {
    getCellType,
    getColorFromCellType,
    getDisplacementByFrame,
    groupByFrame,
    inBox,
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
        .text("Average Cell Displacement (Pixels) per Frame")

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

        const mainBox = svg
            .append("rect")
            .attr("y", (height / 4) * i + offsetY)
            .attr("width", "100%")
            .attr("height", height / 4 + offsetY)
            .attr("fill", i % 2 === 0 ? "#f1f5f9" : "#e6eaed")
            .attr("opacity", 1)
            .attr("id", `main-box-for-${cellName}`)

        const line = d3.line().x(xAccessorScale).y(yAccessorScale)

        for (const [lineName, data] of Object.entries(cellLines)) {
            const displacement = getDisplacementByFrame(groupByFrame(data))
            const opacity = 1 / Object.keys(cellLines).length
            const lineage = `${cellName}-${lineName}`
            svg.append("path")
                .attr("d", line(displacement))
                .attr("stroke", "transparent")
                .attr("stroke-width", 5)
                .attr("fill", "none")
                .on("mouseover", () => mouseOver(lineage))
                .on("mouseout", () => mouseOut(lineage))
                .on("click", () => click(lineage))
            const lineSvg = svg
                .append("path")
                .attr("d", line(displacement))
                .attr("stroke", getColorFromCellType(cellName))
                .attr("stroke-width", 2)
                .attr("opacity", opacity)
                .attr("fill", "none")
                .attr("pointer-events", "none")
            lines.set(lineage, {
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
        let offsetYT = 50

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
            .attr("id", `avg-line-checkbox-${cellName}`)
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
            .attr("x", offsetX + 40)
            .attr("y", (height / 4) * i + offsetY + offsetYT + 16 - 40)
            .attr("font-size", 12)
            .text("Tooltip")
        svg.append("foreignObject")
            .attr("x", offsetX + 75)
            .attr("y", (height / 4) * i + offsetY + offsetYT + 2 - 40)
            .attr("width", 30)
            .attr("height", 30)
            .append("xhtml:div")
            .append("input")
            .attr("type", "checkbox")
            .property("checked", true)
            .attr("id", `tooltip-checkbox-${cellName}`)

        offsetYT = 44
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

        const dragBar = svg
            .append("rect")
            .attr("x", 0)
            .attr("y", top)
            .attr("width", 1)
            .attr("height", bottom - top)
            .attr("fill", "#777777CC")
            .attr("pointer-events", "none")

        svg.append("rect")
            .attr("x", figureBDimensions.left)
            .attr("y", top)
            .attr("width", figureBDimensions.right - figureBDimensions.left)
            .attr("height", bottom - top)
            .attr("fill", "transparent")
            .attr("pointer-events", "none")
            .attr("id", `mouseOverBox-${cellName}`)

        mainBox
            .on("pointerover", (event) => {
                const rect = d3
                    .select(`#mouseOverBox-${cellName}`)
                    .node()
                    .getBoundingClientRect()
                if (!inBox(rect, event.clientX, event.clientY)) {
                    d3.select("#tooltip").style("visibility", "hidden")
                    dragBar.style("visibility", "hidden")
                    return
                }
                dragBar.style("visibility", "visible")
                if (
                    !d3
                        .select(`#tooltip-checkbox-${cellName}`)
                        .property("checked")
                ) {
                    d3.select("#tooltip").html(null)
                    return
                }
                const pos = Math.round(xScale.invert(event.pageX))
                let string = constructTooltip(dataset, cellName, pos)
                d3.select("#tooltip")
                    .style("visibility", "visible")
                    .style("transform", "none")
                    .html(string)
            })
            .on("pointermove", (event) => {
                const rect = d3
                    .select(`#mouseOverBox-${cellName}`)
                    .node()
                    .getBoundingClientRect()
                if (!inBox(rect, event.pageX, event.pageY)) {
                    d3.select("#tooltip").style("visibility", "hidden")
                    dragBar.style("visibility", "hidden")
                    return
                }
                dragBar.attr("x", event.pageX)
                dragBar.style("visibility", "visible")
                if (
                    !d3
                        .select(`#tooltip-checkbox-${cellName}`)
                        .property("checked")
                ) {
                    d3.select("#tooltip").html(null)
                    return
                }
                const pos = Math.round(xScale.invert(event.pageX))
                let string = constructTooltip(dataset, cellName, pos)
                d3.select("#tooltip")
                    .style("visibility", "visible")
                    .style("transform", "none")
                    .style("top", `${event.pageY - 10}px`)
                    .style("left", `${event.pageX + 10}px`)
                    .html(string)
            })
            .on("pointerleave", () => {
                d3.select("#tooltip").style("visibility", "hidden")
                dragBar.style("visibility", "hidden")
            })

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
                [figureBDimensions.right, bottom + 20],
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

function constructTooltip(dataset, cellName, pos) {
    let string = `Average Displacement (Frame: ${pos}):`
    let allFalse = true
    for (const lineName of Object.keys(dataset[cellName])) {
        allFalse =
            allFalse && !globalThis.getLineageStatus(`${cellName}-${lineName}`)
    }
    if (
        d3.select(`#avg-line-checkbox-${cellName}`).property("checked") &&
        allFalse
    ) {
        const aggregateCellLine = Object.values(dataset[cellName]).flat()
        const aggregateDisplacementByFrame = getDisplacementByFrame(
            groupByFrame(aggregateCellLine),
        )
        const frame = aggregateDisplacementByFrame.filter(
            (d) => +d.frame_t === pos,
        )
        if (frame.length > 0) {
            string += `<br/><span class="small">Aggregate: ${frame[0].DISPLACEMENT}<span/>`
        }
    }
    for (const [lineName, data] of Object.entries(dataset[cellName])) {
        if (
            !globalThis.getLineageStatus(`${cellName}-${lineName}`) &&
            !allFalse
        )
            continue
        const displacementByFrame = getDisplacementByFrame(groupByFrame(data))
        const frame = displacementByFrame.filter((d) => +d.frame_t === pos)
        if (frame.length > 0) {
            string += `<br/><span class="small">${cellName}-${lineName}: ${frame[0].DISPLACEMENT}<span/>`
        }
    }

    return string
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

function mouseOver(lineage) {
    globalThis.onHover({ lineage: lineage, hover: true })
}

function mouseOut(lineage) {
    globalThis.onHover({ lineage: lineage, hover: false })
}

function click(lineage) {
    globalThis.setLineageStatus(lineage, !globalThis.getLineageStatus(lineage))
}
