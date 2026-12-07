// ================
// === FIGURE B ===
// ================

import { figureBDimensions } from "./dimensions.js"
import { getDisplacementByFrame, groupByFrame } from "./utils.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureB(dataset, dashboard) {
    const displacementByFrame = getDisplacementByFrame(groupByFrame(dataset))

    const xAccessor = (d, i) => i + 1
    const yAccessor = (d) => +d.displacement

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(displacementByFrame, xAccessor)])
        .range([figureBDimensions.left, figureBDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain(d3.extent(displacementByFrame, yAccessor))
        .range([figureBDimensions.bottom, figureBDimensions.top])

    const xAccessorScale = (d, i) => xScale(xAccessor(d, i))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureBDimensions.width)
        .attr("height", figureBDimensions.height)
        .attr("y", figureBDimensions.y)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureBDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    const brush = d3
        .brushX()
        .extent([
            [figureBDimensions.left, figureBDimensions.top],
            [figureBDimensions.right, figureBDimensions.bottom],
        ])
        .on("brush start", ({ selection, sourceEvent }) => {
            if (!sourceEvent) return
            if (!selection) {
                globalThis.clearFrameRange(brush)
                return
            }
            const [x0, x1] = selection.map(xScale.invert)
            globalThis.updateFrameRange([x0, x1], brush)
        })

    svg.append("path")
        .attr("d", line(displacementByFrame))
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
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
        .style("transform", `translateY(${figureBDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureBDimensions.left}px)`)

    const brushGroup = svg.append("g").attr("class", "brush").call(brush)

    globalThis.updateFrameRangeMethods.push(function (range, callingBrush) {
        if (brush === callingBrush) return
        brush.move(brushGroup, [xScale(range[0]), xScale(range[1])])
    })
    globalThis.clearFrameRangeMethods.push(function (callingBrush) {
        if (brush === callingBrush) return
        brush.move(brushGroup, null)
    })
}
