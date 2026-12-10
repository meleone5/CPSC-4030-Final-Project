// ================
// === FIGURE D ===
// ================

import { figureDDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { getCellLineages, getColorFromCellType } from "./utils.js"

export function figureD(dataset, dashboard) {
    const xScale = d3
        .scaleLinear()
        .domain([0, 384])
        .range([figureDDimensions.left, figureDDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, 1])
        .range([figureDDimensions.bottom, figureDDimensions.left])

    const svg = dashboard
        .append("svg")
        .attr("width", figureDDimensions.width)
        .attr("height", figureDDimensions.height)
        .attr("x", figureDDimensions.x)

    debugColor(svg, "#f1f5f9")
    debugBox(svg, figureDDimensions)

    const dropdown = svg
        .append("foreignObject")
        .attr("x", figureDDimensions.left)
        .attr("y", 5)
        .attr("width", "100%")
        .attr("height", 50)
        .append("xhtml:select")
        .attr("id", "sort-lineage-dropdown")

    const tree = svg.append("svg")

    dropdown.on("change", dropdownChange(tree, dataset, xScale, svg))

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureDDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale).ticks(0)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureDDimensions.left}px)`)

    const selected = svg
        .append("rect")
        .attr("x", 0)
        .attr("y", figureDDimensions.top)
        .attr("width", 0)
        .attr("height", figureDDimensions.bottom - figureDDimensions.top)
        .attr("fill", "#7777774D")

    const brush = d3
        .brushX()
        .extent([
            [figureDDimensions.left, figureDDimensions.bottom],
            [figureDDimensions.right, figureDDimensions.height],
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

    /*
    globalThis.setLineageMethods.push(function (range, lineage, status) {
        const type = lineage.substring(0, lineage.lastIndexOf("-"))
        const line = lineage.substring(
            lineage.lastIndexOf("-") + 1,
            lineage.length,
        )

        const lineages = getCellLineages(dataset[type][line])
        dropdown.selectAll("option").remove()

        const sorted = Object.entries(
            Object.groupBy(lineages, (d) => +d.track_id),
        ).sort((a, b) => b[1].length - a[1].length)

        sorted.unshift(["null", { length: "null" }])

        const name = (d) =>
            d[0] === "null"
                ? "No Track Selected"
                : `Track: ${d[0]}, Cell Count: ${d[1].length}`
        const value = (d) => `${d[0]}:${d[1].length}|${type}:${line}`

        dropdown
            .selectAll("option")
            .data(sorted)
            .enter()
            .append("option")
            .attr("value", value)
            .text(name)
    })
     */
}

function dropdownChange(tree, dataset, xScale, svg) {
    return function (event) {
        const split = event.target.value.split("|")
        const lineageTrack = split[0].split(":")
        const typeField = split[1].split(":")
        const track_id = lineageTrack[0]
        const lineage = lineageTrack[1]
        const type = typeField[0]
        const field = typeField[1]

        tree.remove()

        if (track_id === "null") {
            globalThis.trackIdFilter = -1
            return
        }

        globalThis.trackIdFilter = track_id

        const lineageData = dataset[type][field].filter(
            (d) => d.track_id === track_id,
        )

        const root = d3
            .stratify()
            .id((d) => d.cell_id)
            .parentId((d) => (d.PARENT_ID === "-1" ? null : d.PARENT_ID))(
            lineageData,
        )

        const extent = d3.extent(lineageData, (d) => +d.frame_t)

        const treeLayout = d3
            .tree()
            .size([
                figureDDimensions.height -
                    figureDDimensions.padding.top -
                    figureDDimensions.padding.bottom,
                xScale(extent[1]) - xScale(extent[0]),
            ])
        treeLayout(root)

        tree = svg.append("svg").attr("x", 0).attr("y", figureDDimensions.top)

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
                    .linkVertical()
                    .x((d) => d.y + xScale(extent[0]))
                    .y((d) => d.x),
            )

        // Nodes
        const node = tree
            .append("g")
            .selectAll("g")
            .data(root.descendants())
            .join("g")
            .attr(
                "transform",
                (d) => `translate(${d.y + xScale(extent[0])},${d.x})`,
            )

        node.append("circle")
            .attr("r", 2)
            .attr("fill", getColorFromCellType(type))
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
    }
}

/*
function oldFigureD(dataset, dashboard) {
    const lineages = constructLineageInformation(dataset.MCF10A.FLD_102)

    const lineageGroups = {
        other: [],
    }
    for (const lineage of lineages) {
        if (lineage.length < 100) {
            lineageGroups.other.push(...lineage.lineage)
        } else {
            lineageGroups[lineage.lineage[0].lineage] = lineage.lineage
        }
    }

    const xAccessor = (d) => d.DISPLACEMENT

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(getCellLineages(dataset), xAccessor)])
        .range([figureDDimensions.left, figureDDimensions.right])

    const yScale = d3
        .scaleBand()
        .domain(Object.keys(lineageGroups))
        .range([figureDDimensions.bottom, figureDDimensions.top])
        .padding(0.25)

    const svg = dashboard
        .append("svg")
        .attr("width", figureDDimensions.width)
        .attr("height", figureDDimensions.height)
        .attr("x", figureDDimensions.x)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureDDimensions)

    const lineagesSorted = Object.fromEntries(
        Object.entries(lineageGroups).map(([k, v]) => [
            k,
            [...v].sort((a, b) => a.DISPLACEMENT - b.DISPLACEMENT),
        ]),
    )

    let boxAndW = []

    Object.entries(lineagesSorted).forEach(([k, v]) => {
        let entry = {
            id: k,
            min: d3.min(v, xAccessor),
            q1: d3.quantile(v, 0.25, xAccessor),
            median: d3.quantile(v, 0.5, xAccessor),
            q3: d3.quantile(v, 0.75, xAccessor),
            max: d3.max(v, xAccessor),
        }

        boxAndW.push(entry)
    })

    const debugPlotBounds = (i) =>
        `#${(i * 20 + 100).toString(16)}${(i * 20 + 100).toString(16)}${(i * 20 + 100).toString(16)}`

    const boxes = svg.append("g").selectAll("rect").data(boxAndW).enter()
    boxes
        .append("rect")
        .attr("width", figureDDimensions.right - figureDDimensions.left)
        .attr("height", yScale.bandwidth())
        .attr("x", figureDDimensions.left)
        .attr("y", (d) => yScale(d.id))
        .attr("fill", (d, i) => debugPlotBounds(i))
    drawBoxPlot(boxes, xScale, yScale)

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureDDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureDDimensions.left}px)`)
}

function drawBoxPlot(boxes, xScale, yScale) {
    boxes
        .append("rect")
        .attr("width", (d) => xScale(+d.q3) - xScale(+d.q1))
        .attr("height", yScale.bandwidth())
        .attr("x", (d) => xScale(+d.q1))
        .attr("y", (d) => yScale(d.id))
        .attr("fill", "steelblue")
    // min
    boxes
        .append("rect")
        .attr("width", 1)
        .attr("height", yScale.bandwidth())
        .attr("x", (d) => xScale(+d.min))
        .attr("y", (d) => yScale(d.id))
        .attr("fill", "black")
    // min - q1
    boxes
        .append("rect")
        .attr("width", (d) => xScale(+d.q1) - xScale(+d.min))
        .attr("height", 1)
        .attr("x", (d) => xScale(+d.min))
        .attr("y", (d) => yScale(d.id) + yScale.bandwidth() / 2)
        .attr("fill", "black")
    // q1
    boxes
        .append("rect")
        .attr("width", 1)
        .attr("height", yScale.bandwidth())
        .attr("x", (d) => xScale(+d.q1))
        .attr("y", (d) => yScale(d.id))
        .attr("fill", "black")
    // q1 - median
    boxes
        .append("rect")
        .attr("width", (d) => xScale(+d.median) - xScale(+d.q1))
        .attr("height", 1)
        .attr("x", (d) => xScale(+d.q1))
        .attr("y", (d) => yScale(d.id))
        .attr("fill", "black")
    boxes
        .append("rect")
        .attr("width", (d) => xScale(+d.median) - xScale(+d.q1))
        .attr("height", 1)
        .attr("x", (d) => xScale(+d.q1))
        .attr("y", (d) => yScale(d.id) + yScale.bandwidth())
        .attr("fill", "black")
    // median
    boxes
        .append("rect")
        .attr("width", 1)
        .attr("height", yScale.bandwidth())
        .attr("x", (d) => xScale(+d.median))
        .attr("y", (d) => yScale(d.id))
        .attr("fill", "black")
    // median - q3
    boxes
        .append("rect")
        .attr("width", (d) => xScale(+d.q3) - xScale(+d.median))
        .attr("height", 1)
        .attr("x", (d) => xScale(+d.median))
        .attr("y", (d) => yScale(d.id))
        .attr("fill", "black")
    boxes
        .append("rect")
        .attr("width", (d) => xScale(+d.q3) - xScale(+d.median))
        .attr("height", 1)
        .attr("x", (d) => xScale(+d.median))
        .attr("y", (d) => yScale(d.id) + yScale.bandwidth())
        .attr("fill", "black")
    // q3
    boxes
        .append("rect")
        .attr("width", 1)
        .attr("height", yScale.bandwidth())
        .attr("x", (d) => xScale(+d.q3))
        .attr("y", (d) => yScale(d.id))
        .attr("fill", "black")
    // q3 - max
    boxes
        .append("rect")
        .attr("width", (d) => xScale(+d.max) - xScale(+d.q3))
        .attr("height", 1)
        .attr("x", (d) => xScale(+d.q3))
        .attr("y", (d) => yScale(d.id) + yScale.bandwidth() / 2)
        .attr("fill", "black")
    // max
    boxes
        .append("rect")
        .attr("width", 1)
        .attr("height", yScale.bandwidth())
        .attr("x", (d) => xScale(+d.max))
        .attr("y", (d) => yScale(d.id))
        .attr("stroke", "black")
}
*/
