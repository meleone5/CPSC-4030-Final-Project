// ================
// === FIGURE D ===
// ================

import { figureDDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { constructLineageInformation, getCellLineages } from "./utils.js"

export function figureD(dataset, dashboard) {
    console.log(dataset.summary)

    const svg = dashboard
        .append("svg")
        .attr("width", figureDDimensions.width)
        .attr("height", figureDDimensions.height)
        .attr("x", figureDDimensions.x)

    debugColor(svg, "#BBBBBB")
    debugBox(svg, figureDDimensions)

    const width = 200
    const sortOptions = [
        "A-Z",
        "Z-A",
        "Cell Count (Descending)",
        "Cell Count (Ascending)",
    ]
    const dropdown = svg
        .append("foreignObject")
        .attr("x", figureDDimensions.right - width)
        .attr("y", 5)
        .attr("width", width)
        .attr("height", 50)
        .append("xhtml:select")
        .attr("id", "sort-lineage-dropdown")

    dropdown
        .selectAll("option")
        .data(sortOptions)
        .enter()
        .append("option")
        .attr("value", (d) => d)
        .text((d) => d)

    globalThis.setLineageMethods.push(function (range, lineage, status) {
        const type = lineage.substring(0, lineage.lastIndexOf("-"))
        const line = lineage.substring(
            lineage.lastIndexOf("-") + 1,
            lineage.length,
        )
        const lineages = getCellLineages(dataset[type][line])
        const groups = Object.groupBy(lineages, (d) => d.lineage)
        //console.log(Object.keys(groups))
    })
}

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
