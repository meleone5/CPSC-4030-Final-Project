// ================
// === FIGURE A ===
// ================

import { figureADimensions } from "./dimensions.js"
import { getCellType, getColorFromCellType, groupByFrame } from "./utils.js"
import { d3, debugBox, debugColor } from "./debug.js"

const xAccessor = (d) => {
    if (d.length === 0) console.error("EMPTY")
    return +d[0].frame_t
}
const yAccessor = (d) => d.length

const lines = new Map()

export function figureA(dataset, dashboard) {
    const xScale = d3
        .scaleLinear()
        .domain([0, 384])
        .range([figureADimensions.left, figureADimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, 187])
        .range([figureADimensions.bottom, figureADimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureADimensions.width)
        .attr("height", figureADimensions.height)
        .attr("y", figureADimensions.y)

    debugColor(svg, "#e6eaed")
    debugBox(dashboard, figureADimensions)

    svg.append("text")
        .attr("x", 12)
        .attr("y", 18)
        .attr("font-size", 16)
        .attr("font-weight", "bold")
        .text("Number of Cells per Frame")

    svg.append("text")
        .attr("x", xScale(192))
        .attr("y", figureADimensions.height - 2)
        .attr("font-size", 12)
        .text("Frame")

    svg.append("text")
        .attr("x", -160)
        .attr("y", 120)
        .attr("font-size", 12)
        .attr("transform", "rotate(-90)")
        .text("Cell Count")

    svg.append("rect")
        .attr("id", "mouseOverBox")
        .attr("x", figureADimensions.left)
        .attr("y", figureADimensions.top)
        .attr("width", figureADimensions.right - figureADimensions.left)
        .attr("height", figureADimensions.bottom - figureADimensions.top)
        .attr("fill", "transparent")

    let i = 1
    for (const cellName of Object.keys(dataset)) {
        if (cellName === "summary") continue
        const fontSize = 12
        let offset = 10
        switch (cellName) {
            case "HEK293T":
                offset = 30
                break
            case "MCF10A":
                offset = 34
                break
            case "U87":
                offset = 60
                break
        }
        const offsetY = 45
        svg.append("text")
            .attr("x", offset)
            .attr("y", i * figureADimensions.top + offsetY + 10)
            .attr("font-size", fontSize)
            .text(cellName)
        svg.append("rect")
            .attr("x", 85)
            .attr("y", i * figureADimensions.top + offsetY)
            .attr("width", fontSize)
            .attr("height", fontSize)
            .attr("fill", getColorFromCellType(cellName))
            .attr("stroke", "black")
            .attr("stroke-width", 1)
        i++
    }

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    for (const [cellName, cellLines] of Object.entries(dataset)) {
        if (cellName === "summary") continue
        for (const [lineName, data] of Object.entries(cellLines)) {
            const lineage = `${cellName}-${lineName}`
            const lineSvg = svg
                .append("path")
                .attr("d", line(groupByFrame(data)))
                .attr("stroke", getColorFromCellType(cellName))
                .attr("stroke-width", 2)
                .attr("fill", "none")
                .attr("cursor", "pointer")
                .on("mouseover", () => mouseOver(lineage))
                .on("mouseout", () => mouseOut(lineage))
                .on("click", () => click(lineage))

            lines.set(lineage, lineSvg)
        }
    }

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureADimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureADimensions.left}px)`)

    const dragBar = svg
        .append("rect")
        .attr("x", figureADimensions.left)
        .attr("y", figureADimensions.top)
        .attr("width", 1)
        .attr("height", figureADimensions.bottom - figureADimensions.top)
        .attr("fill", "#777777CC")
        .attr("pointer-events", "none")

    svg.on("pointerover", (event) => {
        const rect = d3.select("#mouseOverBox").node().getBoundingClientRect()
        if (event.pageX < rect.left || event.pageX > rect.right) return
        if (event.pageY < rect.top || event.pageY > rect.bottom) return
        const pos = Math.round(xScale.invert(event.pageX))
        let string = "Cell Counts:"
        let allFalse = true
        for (const [lineage] of lines) {
            allFalse = allFalse && !globalThis.getLineageStatus(lineage)
        }
        dragBar.style("visibility", "visible")
        if (!d3.select("#tooltip-checkbox").property("checked")) return
        for (const [cellName, cellLines] of Object.entries(dataset)) {
            if (cellName === "summary") continue
            for (const [lineName, data] of Object.entries(cellLines)) {
                if (
                    !globalThis.getLineageStatus(`${cellName}-${lineName}`) &&
                    !allFalse
                )
                    continue
                const frame = data.filter((d) => +d.frame_t === pos)
                const groups = groupByFrame(frame)
                if (groups.length > 0) {
                    string += `<br/><span class="small">${cellName}-${lineName}: ${groups[0].length}<span/>`
                }
            }
        }
        d3.select("#tooltip")
            .style("visibility", "visible")
            .style("transform", "none")
            .html(string)
    })
        .on("pointermove", (event) => {
            const rect = d3
                .select("#mouseOverBox")
                .node()
                .getBoundingClientRect()
            if (event.pageX < rect.left || event.pageX > rect.right) {
                d3.select("#tooltip").style("visibility", "hidden")
                dragBar.style("visibility", "hidden")
                return
            }
            if (event.pageY < rect.top || event.pageY > rect.bottom) {
                d3.select("#tooltip").style("visibility", "hidden")
                dragBar.style("visibility", "hidden")
                return
            }

            const pos = Math.round(xScale.invert(event.pageX))
            dragBar.attr("x", event.pageX)
            let string = "Cell Counts:"

            let allFalse = true
            for (const [lineage] of lines) {
                allFalse = allFalse && !globalThis.getLineageStatus(lineage)
            }
            d3.select("#tooltip")
                .style("top", `${event.pageY - 10}px`)
                .style("left", `${event.pageX + 10}px`)
            if (!d3.select("#tooltip-checkbox").property("checked")) return
            for (const [cellName, cellLines] of Object.entries(dataset)) {
                if (cellName === "summary") continue
                for (const [lineName, data] of Object.entries(cellLines)) {
                    if (
                        !globalThis.getLineageStatus(
                            `${cellName}-${lineName}`,
                        ) &&
                        !allFalse
                    )
                        continue
                    const frame = data.filter((d) => +d.frame_t === pos)
                    const groups = groupByFrame(frame)
                    if (groups.length > 0) {
                        string += `<br/><span class="small">${cellName}-${lineName}: ${groups[0].length}<span/>`
                    }
                }
            }
            d3.select("#tooltip").html(string)
        })
        .on("pointerleave", (event) => {
            d3.select("#tooltip").style("visibility", "hidden")
            dragBar.style("visibility", "hidden")
        })

    svg.append("text")
        .attr("x", 44)
        .attr("y", 54)
        .attr("font-size", 12)
        .text("Tooltip")
    svg.append("foreignObject")
        .attr("x", 80)
        .attr("y", 40)
        .attr("width", 30)
        .attr("height", 30)
        .append("xhtml:div")
        .append("input")
        .attr("type", "checkbox")
        .property("checked", true)
        .attr("id", "tooltip-checkbox")

    const selected = svg
        .append("rect")
        .attr("x", 0)
        .attr("y", figureADimensions.top)
        .attr("width", 0)
        .attr("height", figureADimensions.bottom - figureADimensions.top)
        .attr("fill", "#7777774D")
        .attr("pointer-events", "none")

    const brush = d3
        .brushX()
        .extent([
            [figureADimensions.left, figureADimensions.bottom],
            [figureADimensions.right, figureADimensions.height],
        ])
        .on("start brush end", ({ selection, sourceEvent }) => {
            if (!sourceEvent) return
            if (!selection) {
                selected.attr("width", 0)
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

    globalThis.onHoverMethods.push(function (hoverEvent) {
        if (hoverEvent.hover) {
            for (const [lineage, line] of lines) {
                if (!globalThis.getLineageStatus(lineage))
                    line.attr("opacity", 0.1)
            }
            lines.get(hoverEvent.lineage).attr("opacity", 1)
        } else {
            let allFalse = true
            for (const [lineage] of lines) {
                allFalse = allFalse && !globalThis.getLineageStatus(lineage)
            }
            if (allFalse) {
                for (const [, line] of lines) {
                    line.attr("opacity", 1)
                }
            } else {
                if (!globalThis.getLineageStatus(hoverEvent.lineage))
                    lines.get(hoverEvent.lineage).attr("opacity", 0.1)
            }
        }
    })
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
