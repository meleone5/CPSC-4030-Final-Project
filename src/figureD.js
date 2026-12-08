// ================
// === FIGURE D ===
// ================

import { figureDDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { constructLineageInformation, getCellLineages } from "./utils.js"

export function figureD(dataset, dashboard) {
    const lineages = constructLineageInformation(dataset)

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

    for (const key of Object.keys(lineageGroups)){
        lineageGroups[key] = lineageGroups[key].filter(
            d => Number.isFinite(d.DISPLACEMENT)
        )
        if (lineageGroups[key].length === 0){
            delete lineageGroups[key]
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
        .attr("id", "figureD")
        .attr("width", figureDDimensions.width)
        .attr("height", figureDDimensions.height)
        .attr("x", figureDDimensions.x)

    svg.append("text")
        .attr("x", 10)
        .attr("y", 18)
        .attr("font-size", 13)
        .attr("font-weight","bold")
        .text(`Displacement: ${dataset[0].lineage}`)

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

    //const debugPlotBounds = (i) =>
        //`#${(i * 20 + 100).toString(16)}${(i * 20 + 100).toString(16)}${(i * 20 + 100).toString(16)}`

    const boxes = svg.append("g").selectAll("rect").data(boxAndW).enter()
    boxes
        .append("rect")
        .attr("width", figureDDimensions.right - figureDDimensions.left)
        .attr("height", yScale.bandwidth())
        .attr("x", figureDDimensions.left)
        .attr("y", (d) => yScale(d.id))
        .attr("fill", (d, i) => i % 2 === 0? "#f1f5f9" : "white")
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
