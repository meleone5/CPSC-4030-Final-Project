// ================
// === FIGURE A ===
// ================

import { figureADimensions } from "./dimensions.js"
import { groupByFrame } from "./utils.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureA(dataset, dashboard) {
    const datasetByFrame = groupByFrame(dataset.FLD_102)

    const xAccessor = (d, i) => i + 1
    const yAccessor = (d) => d.length

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetByFrame, xAccessor)])
        .range([figureADimensions.left, figureADimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetByFrame, yAccessor)])
        .range([figureADimensions.bottom, figureADimensions.top])

    const xAccessorScale = (d, i) => xScale(xAccessor(d, i))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureADimensions.width)
        .attr("height", figureADimensions.height)
        .attr("y", figureADimensions.y)

    debugColor(svg, "#DDDDDD")
    debugBox(dashboard, figureADimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    svg.append("path")
        .attr("d", line(datasetByFrame))
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("fill", "none")

    //const entries = Object.entries(dataset)
    //for (let i = 0; i < entries.length; i++) {
    //    const setByFrame = groupByFrame(entries[i][1])
    //
    //    svg.append("path")
    //        .attr("d", line(setByFrame))
    //        .attr("stroke", "steelblue")
    //        .attr("stroke-width", 2)
    //        .attr("fill", "none")
    //}

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureADimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureADimensions.left}px)`)

    const selected = svg
        .append("rect")
        .attr("x", 0)
        .attr("y", figureADimensions.top)
        .attr("width", 0)
        .attr("height", figureADimensions.bottom - figureADimensions.top)
        .attr("fill", "#7777774D")

    const brush = d3
        .brushX()
        .extent([
            [figureADimensions.left, figureADimensions.bottom],
            [figureADimensions.right, figureADimensions.height],
        ])
        .on("brush start", ({ selection, sourceEvent }) => {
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
        if (brush === callingBrush) return
        brush.move(brushGroup, null)
    })
}
