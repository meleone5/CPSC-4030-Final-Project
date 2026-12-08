// ================
// === FIGURE E ===
// ================

import { figureEDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureE(dataset, dashboard) {
    let datasetLineage1592 = dataset.filter((d) => +d.track_id === 1592)

    const xAccessor = (d) => +d.frame_t

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetLineage1592, xAccessor)])
        .range([figureEDimensions.left, figureEDimensions.right])

    const root = d3
        .stratify()
        .id((d) => d.cell_id)
        .parentId((d) => (d.PARENT_ID === "-1" ? null : d.PARENT_ID))(
        datasetLineage1592,
    )

    const treeLayout = d3
        .tree()
        .size([
            figureEDimensions.height -
                figureEDimensions.padding.top -
                figureEDimensions.padding.bottom,
            figureEDimensions.width -
                figureEDimensions.padding.left -
                figureEDimensions.padding.right,
        ])
    treeLayout(root)

    const svg = dashboard
        .append("svg")
        .attr("width", figureEDimensions.width)
        .attr("height", figureEDimensions.height)
        .attr("y", figureEDimensions.y)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureEDimensions)

    const tree = svg
        .append("svg")
        .attr("x", figureEDimensions.left)
        .attr("y", figureEDimensions.top)

    // Links
    tree.append("g")
        .attr("fill", "none")
        .attr("stroke", "#999")
        .selectAll("path")
        .data(root.links())
        .join("path")
        .attr(
            "d",
            d3
                .linkHorizontal()
                .x((d) => d.y)
                .y((d) => d.x),
        )

    // Nodes
    const node = tree
        .append("g")
        .selectAll("g")
        .data(root.descendants())
        .join("g")
        .attr("transform", (d) => `translate(${d.y},${d.x})`)

    node.append("circle").attr("r", 2).attr("fill", "steelblue")
    //.attr("fill", (d) => (d.children ? "#555" : "#999"))

    node.append("text")
        .attr("dy", 3.3)
        .attr("font-size", 10)
        .text((d) =>
            d.data.FUTURE_STATUS === "no_future" &&
            +d.data.frame_t !== xScale.domain()[1]
                ? "X"
                : null,
        )
        .attr("text-anchor", "middle")

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureEDimensions.bottom}px)`)

    const selected = svg
        .append("rect")
        .attr("x", 0)
        .attr("y", figureEDimensions.top)
        .attr("width", 0)
        .attr("height", figureEDimensions.bottom - figureEDimensions.top)
        .attr("fill", "#7777774D")

    const brush = d3
        .brushX()
        .extent([
            [figureEDimensions.left, figureEDimensions.bottom],
            [figureEDimensions.right, figureEDimensions.height],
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
}
