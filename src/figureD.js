// ================
// === FIGURE D ===
// ================

import { figureDDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { drawX, getCellLineages, getColorFromCellType } from "./utils.js"

let sorting = (a, b) => b[1].length - a[1].length
let lastSelected = ""

export function figureD(dataset, dashboard) {
    const xScale = d3
        .scaleLinear()
        .domain([0, 1])
        .range([figureDDimensions.left, figureDDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, 384])
        .range([figureDDimensions.top, figureDDimensions.bottom])

    const svg = dashboard
        .append("svg")
        .attr("width", figureDDimensions.width)
        .attr("height", figureDDimensions.height)
        .attr("x", figureDDimensions.x)

    debugColor(svg, "#f1f5f9")
    debugBox(svg, figureDDimensions)

    svg.append("text")
        .attr("x", 12)
        .attr("y", 20)
        .attr("font-size", 16)
        .attr("font-weight", "bold")
        .text("Lineage Tree")

    const sortOptions = [
        "Cell Count (Descending)",
        "Cell Count (Ascending)",
        "Track ID (Descending)",
        "Track ID (Ascending)",
    ]
    const dropdown = svg
        .append("foreignObject")
        .attr("x", figureDDimensions.right - 178)
        .attr("y", 0)
        .attr("width", "100%")
        .attr("height", 50)
        .append("xhtml:select")
        .attr("id", "sort-lineage-dropdown")

    svg.append("text")
        .attr("x", figureDDimensions.right - 255)
        .attr("y", 19)
        .attr("font-size", 14)
        .text("Sort Tracks:")

    dropdown
        .selectAll("option")
        .data(sortOptions)
        .enter()
        .append("option")
        .attr("value", (d) => d)
        .text((d) => d)

    dropdown.on("change", (event) => {
        switch (event.target.value) {
            case "Cell Count (Descending)":
                sorting = (a, b) => b[1].length - a[1].length
                break
            case "Cell Count (Ascending)":
                sorting = (a, b) => a[1].length - b[1].length
                break
            case "Track ID (Descending)":
                sorting = (a, b) => +b[0] - +a[0]
                break
            case "Track ID (Ascending)":
                sorting = (a, b) => +a[0] - +b[0]
                break
        }
        refreshMenu()
    })

    const menuRoot = svg
        .append("foreignObject")
        .attr("x", figureDDimensions.right)
        .attr("y", 0)
        .attr("width", figureDDimensions.width - figureDDimensions.right)
        .attr("height", figureDDimensions.height)
        .append("xhtml:div")
        .style("display", "flex")
        .style("flex-direction", "column")
        .style("width", "100%")
        .style("height", "100%")
        .style("background-color", "#e6eaed")
        .style("box-sizing", "border-box")

    menuRoot.append("xhtml:div").text("Tracks:")

    const menu = menuRoot
        .append("xhtml:div")
        .style("background-color", "#d5d9dc")
        .style("box-sizing", "border-box")
        .attr("id", "select-lineage-menu")

    const tree = svg.append("svg")

    menu.on("change", (event) => {
        const split = event.target.value.split("|")
        const lineageTrack = split[0].split(":")
        const typeField = split[1].split(":")
        const track_id = lineageTrack[0]
        const lineage = lineageTrack[1]
        const type = typeField[0]
        const field = typeField[1]

        if (track_id === "null") {
            globalThis.setTrackIdFilter(0, event.target.value)
            return
        }

        globalThis.setTrackIdFilter(+track_id, event.target.value)
    })

    const xAxisGen = d3.axisBottom(xScale).ticks(0)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureDDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureDDimensions.left}px)`)

    const selected = svg
        .append("rect")
        .attr("x", figureDDimensions.left)
        .attr("y", figureDDimensions.top)
        .attr("width", figureDDimensions.right - figureDDimensions.left)
        .attr("height", 0)
        .attr("fill", "#7777774D")
        .attr("pointer-events", "none")

    const brush = d3
        .brushY()
        .extent([
            [0, figureDDimensions.top],
            [figureDDimensions.left, figureDDimensions.bottom],
        ])
        .on("start brush end", ({ selection, sourceEvent }) => {
            if (!sourceEvent) return
            if (!selection) {
                selected.attr("height", 0)
                globalThis.clearFrameRange(brush)
                return
            }
            const [y0, y1] = selection.map(yScale.invert)
            globalThis.updateFrameRange([y0, y1], brush)
            selected
                .attr("y", yScale(y0))
                .attr("height", yScale(y1) - yScale(y0))
        })

    const brushGroup = svg.append("g").attr("class", "brush").call(brush)

    globalThis.updateFrameRangeMethods.push(function (range, callingBrush) {
        if (brush === callingBrush) return
        brush.move(brushGroup, [yScale(range[0]), yScale(range[1])])
        selected
            .attr("y", yScale(range[0]))
            .attr("height", yScale(range[1]) - yScale(range[0]))
    })
    globalThis.clearFrameRangeMethods.push(function (callingBrush) {
        selected.attr("height", 0)
        if (brush === callingBrush) return
        brush.move(brushGroup, null)
    })

    globalThis.setLineageStatusMethods.push(updateMenu)

    function updateMenu(lineage, status) {
        if (lineage === lastSelected && !status) refreshMenu()
        if (!status) return

        if (lineage !== lastSelected && status && lastSelected !== "") {
            const type = lastSelected.substring(
                0,
                lastSelected.lastIndexOf("-"),
            )
            const line = lastSelected.substring(
                lastSelected.lastIndexOf("-") + 1,
                lastSelected.length,
            )
            d3.select("#lineage-tree").remove()
            globalThis.setTrackIdFilter(0, `null:null|${type}:${line}`)
        }

        lastSelected = lineage
        const type = lineage.substring(0, lineage.lastIndexOf("-"))
        const line = lineage.substring(
            lineage.lastIndexOf("-") + 1,
            lineage.length,
        )

        const lineages = getCellLineages(dataset[type][line])
        menu.selectAll("label").remove()

        const sorted = Object.entries(
            Object.groupBy(lineages, (d) => +d.track_id),
        ).sort(sorting)

        sorted.unshift(["null", { length: "null", track_id: -1 }])

        const name = (d) =>
            d[0] === "null" ? "N/A" : `Id: ${d[0]}, Cell Count: ${d[1].length}`
        const value = (d) => `${d[0]}:${d[1].length}|${type}:${line}`

        menu.selectAll("label")
            .data(sorted)
            .enter()
            .append("label")
            .attr("class", "lineage-label")
            .html(
                (d) =>
                    `<input type="radio" value="${value(d)}" name="menu-choice" id="${value(d)}"> ${name(d)}`,
            )
    }

    function refreshMenu() {
        menu.selectAll("label").remove()
        const lineage = lastSelected
        if (!globalThis.getLineageStatus(lineage)) {
            const type = lineage.substring(0, lineage.lastIndexOf("-"))
            const line = lineage.substring(
                lineage.lastIndexOf("-") + 1,
                lineage.length,
            )
            d3.select("#lineage-tree").remove()
            globalThis.setTrackIdFilter(0, `null:null|${type}:${line}`)
            return
        }
        const type = lineage.substring(0, lineage.lastIndexOf("-"))
        const line = lineage.substring(
            lineage.lastIndexOf("-") + 1,
            lineage.length,
        )

        const lineages = getCellLineages(dataset[type][line])

        const sorted = Object.entries(
            Object.groupBy(lineages, (d) => +d.track_id),
        ).sort(sorting)

        sorted.unshift(["null", { length: "null", track_id: -1 }])

        const name = (d) =>
            d[0] === "null" ? "N/A" : `Id: ${d[0]}, Cell Count: ${d[1].length}`
        const value = (d) => `${d[0]}:${d[1].length}|${type}:${line}`

        menu.selectAll("label")
            .data(sorted)
            .enter()
            .append("label")
            .attr("class", "lineage-label")
            .html(
                (d) =>
                    `<input type="radio" value="${value(d)}" name="menu-choice" id="${value(d)}"> ${name(d)}`,
            )
    }

    globalThis.setTrackIdFilterMethods.push(function (trackId, lineage) {
        trackSelectionChange(
            tree,
            dataset,
            yScale,
            svg,
        )({
            target: {
                value: lineage,
            },
        })
        refreshMenu()
    })
}

function trackSelectionChange(tree, dataset, yScale, svg) {
    return function (event) {
        const split = event.target.value.split("|")
        const lineageTrack = split[0].split(":")
        const typeField = split[1].split(":")
        const track_id = lineageTrack[0]
        const lineage = lineageTrack[1]
        const type = typeField[0]
        const field = typeField[1]

        d3.select("#lineage-tree").remove()

        const lineageData = dataset[type][field].filter(
            (d) => d.track_id === track_id,
        )

        const lineageDataFix = [
            ...lineageData,
            { PARENT_ID: null, cell_id: -1, frame_t: 0 },
        ]

        const root = d3
            .stratify()
            .id((d) => d.cell_id)
            .parentId((d) => d.PARENT_ID)(lineageDataFix)

        const extent = d3.extent(lineageData, (d) => +d.frame_t)

        const treeLayout = d3
            .tree()
            .size([
                figureDDimensions.right - figureDDimensions.left,
                yScale(extent[1]) - yScale(extent[0]),
            ])
        treeLayout(root)

        tree = svg
            .append("svg")
            .attr("id", "lineage-tree")
            .attr("x", figureDDimensions.left)
            .attr("y", 0)

        const links = root.links().filter((d) => d.source.depth > 0)

        // Links
        tree.append("g")
            .attr("fill", "none")
            .attr("stroke", "#999")
            .selectAll("path")
            .data(links)
            .join("path")
            .attr(
                "d",
                d3
                    .linkHorizontal()
                    .x((d) => d.x)
                    .y((d) => d.y + yScale(extent[0])),
            )

        const nodes = root.descendants().filter((d) => d.depth > 0)

        // Nodes
        const node = tree
            .append("g")
            .selectAll("g")
            .data(nodes)
            .join("g")
            .attr(
                "transform",
                (d) => `translate(${d.x},${d.y + yScale(extent[0])})`,
            )

        node.append("circle")
            .attr("r", 2)
            .attr("fill", getColorFromCellType(type))

        node.each(function (d) {
            if (
                d.data.FUTURE_STATUS === "no_future" &&
                +d.data.frame_t !== yScale.domain()[1]
            ) {
                drawX(d3.select(this), 0, 0)
            }
        })
    }
}
