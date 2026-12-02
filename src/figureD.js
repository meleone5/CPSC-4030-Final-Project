// ================
// === FIGURE D ===
// ================

import { figureADimensions, figureDDimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"

export function figureD(dataset, dashboard) {
    let datasetClean = dataset.filter((d) => d.median_step !== "")
    let lineages = Object.groupBy(datasetClean, (d) => +d.lineage)
    lineages = Object.entries(lineages).reduce(
        (acc, [key, arr]) => {
            if (arr.length < 5) {
                acc.other.push(...arr)
            } else {
                acc[key] = arr
            }
            return acc
        },
        { other: [] },
    )

    const xAccessor = (d) => +d.median_step

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetClean, xAccessor)])
        .range([figureDDimensions.left, figureDDimensions.right])

    const yScale = d3
        .scaleBand()
        .domain(Object.keys(lineages))
        .range([figureDDimensions.bottom, figureDDimensions.top])
        .padding(0.25)

    const svg = dashboard
        .append("svg")
        .attr("width", figureDDimensions.width)
        .attr("height", figureDDimensions.height)
        .attr("x", figureADimensions.width)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureDDimensions)

    let lineageSorted = Object.fromEntries(
        Object.entries(lineages).map(([key, arr]) => [
            key,
            arr.toSorted((a, b) => +a.median_step - +b.median_step),
        ]),
    )

    let boxAndW = []

    Object.entries(lineageSorted).forEach(([key, arr]) => {
        let entry = {
            id: key,
            q1: d3.quantile(arr, 0.25, xAccessor),
            median: d3.quantile(arr, 0.5, xAccessor),
            q3: d3.quantile(arr, 0.75, xAccessor),
        }
        entry = {
            ...entry,
            min: d3.min(arr, xAccessor), //entry.q1 - 1.5 * (entry.q3 - entry.q1),
            max: d3.max(arr, xAccessor), //entry.q3 + 1.5 * (entry.q3 - entry.q1),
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
