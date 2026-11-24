const d3 = window.d3

const enableDebugColor = true
const debugColor = (svg, color) => {
    if (!enableDebugColor) return
    svg.append("rect")
        .attr("width", "100%")
        .attr("height", "100%")
        .attr("fill", color)
}

const enableDebugBox = true
const debugBox = (svg, dimensions) => {
    if (!enableDebugBox) return

    if (!(dimensions.right > dimensions.left))
        console.warn("right should be greater than left")
    if (!(dimensions.bottom > dimensions.top))
        console.warn("bottom should be greater than top")

    svg.append("rect")
        .attr("x", dimensions.left)
        .attr("y", dimensions.top)
        .attr("width", dimensions.right - dimensions.left)
        .attr("height", dimensions.bottom - dimensions.top)
        .attr("stroke", "red")
        .attr("stroke-width", "2px")
        .attr("fill", "none")

    svg.append("rect")
        .attr("width", dimensions.width)
        .attr("height", dimensions.height)
        .attr("stroke", "blue")
        .attr("stroke-width", "2px")
        .attr("fill", "none")
}

const ratio = 15 / 16
const padding = 30
let dimensions = {
    width: 1920 * ratio,
    height: 1080 * ratio,
    padding: {
        top: padding,
        left: padding,
        right: padding,
        bottom: padding,
    },
}
dimensions = {
    ...dimensions,
    top: dimensions.padding.top,
    left: dimensions.padding.left,
    right: dimensions.width - dimensions.padding.right,
    bottom: dimensions.height - dimensions.padding.bottom,
}

const dashboard = d3
    .select("#dashboard")
    .attr("width", dimensions.width)
    .attr("height", dimensions.height)

debugColor(dashboard, "#EEEEEE")
debugBox(dashboard, dimensions)

d3.csv("data/per_frame.csv").then((dataset) => {
    figureA(dataset)
    figureB(dataset)
})

d3.csv("data/segments.csv").then((dataset) => {
    figureC(dataset)
    figureE(dataset)
})

d3.csv("data/cells.csv").then((dataset) => {
    figureF(dataset)
})

// ================
// === FIGURE A ===
// ================

let figureADimensions = {
    width: (dimensions.width * 2) / 3,
    height: dimensions.height / 4,
    padding: { ...dimensions.padding },
}
figureADimensions = {
    ...figureADimensions,
    top: figureADimensions.padding.top,
    left: figureADimensions.padding.left,
    right: figureADimensions.width - figureADimensions.padding.right,
    bottom: figureADimensions.height - figureADimensions.padding.bottom,
}

function figureA(dataset) {
    const xAccessor = (d) => +d.frame_t
    const yAccessor = (d) => +d.cells

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, xAccessor)])
        .range([figureADimensions.left, figureADimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, yAccessor)])
        .range([figureADimensions.bottom, figureADimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureADimensions.width)
        .attr("height", figureADimensions.height)

    debugColor(svg, "#DDDDDD")
    debugBox(dashboard, figureADimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    svg.append("path")
        .attr("d", line(dataset))
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("fill", "none")

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureADimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureADimensions.left}px)`)
}

// ================
// === FIGURE B ===
// ================

let figureBDimensions = {
    width: (dimensions.width * 2) / 3,
    height: dimensions.height / 4,
    padding: { ...dimensions.padding },
}
figureBDimensions = {
    ...figureBDimensions,
    top: figureBDimensions.padding.top,
    left: figureBDimensions.padding.left,
    right: figureBDimensions.width - figureBDimensions.padding.right,
    bottom: figureBDimensions.height - figureBDimensions.padding.bottom,
}

function figureB(dataset) {
    let datasetExcludingLast = dataset.slice(0, -1)

    const xAccessor = (d) => +d.frame_t
    const yAccessor = (d) => +d.median_step

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetExcludingLast, xAccessor)])
        .range([figureBDimensions.left, figureBDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain(d3.extent(datasetExcludingLast, yAccessor))
        .range([figureBDimensions.bottom, figureBDimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureBDimensions.width)
        .attr("height", figureBDimensions.height)
        .attr("y", figureADimensions.height)

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureBDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    svg.append("path")
        .attr("d", line(datasetExcludingLast))
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("fill", "none")

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureBDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureBDimensions.left}px)`)
}

// ================
// === FIGURE C ===
// ================

let figureCDimensions = {
    width: (dimensions.width * 2) / 3,
    height: dimensions.height / 4,
    padding: { ...dimensions.padding },
}
figureCDimensions = {
    ...figureCDimensions,
    top: figureCDimensions.padding.top,
    left: figureCDimensions.padding.left,
    right: figureCDimensions.width - figureCDimensions.padding.right,
    bottom: figureCDimensions.height - figureCDimensions.padding.bottom,
}

function figureC(dataset) {
    const xAccessor = (d) => +d.duration
    const yAccessor = (d) => +d.median_step
    const colorAccessor = (d) => {
        switch (d.fate) {
            case "divided":
                return "#498cdb"
            case "left / lost":
                return "#ed7e52"
            case "present at end":
                return "#3dba8d"
            default:
                console.warn(d.fate)
                return "black"
        }
    }

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, xAccessor)])
        .range([figureCDimensions.left, figureCDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(dataset, yAccessor)])
        .range([figureCDimensions.bottom, figureCDimensions.top])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureCDimensions.width)
        .attr("height", figureCDimensions.height)
        .attr("y", figureADimensions.height + figureCDimensions.height)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureBDimensions)

    svg.append("g")
        .selectAll("circle")
        .data(dataset)
        .enter()
        .append("circle")
        .attr("cx", xAccessorScale)
        .attr("cy", yAccessorScale)
        .attr("r", 3)
        .attr("fill", colorAccessor)

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureCDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureCDimensions.left}px)`)
}

// ================
// === FIGURE D ===
// ================

// ================
// === FIGURE E ===
// ================

let figureEDimensions = {
    width: (dimensions.width * 2) / 3,
    height: dimensions.height / 4,
    padding: { ...dimensions.padding },
}
figureEDimensions = {
    ...figureEDimensions,
    top: figureEDimensions.padding.top,
    left: figureEDimensions.padding.left,
    right: figureEDimensions.width - figureEDimensions.padding.right,
    bottom: figureEDimensions.height - figureEDimensions.padding.bottom,
}

function figureE(dataset) {
    let datasetLineage1592 = dataset.filter((d) => +d.lineage === 1592)

    const xAccessor = (d) => +d.end

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetLineage1592, xAccessor)])
        .range([figureEDimensions.left, figureEDimensions.right])

    const svg = dashboard
        .append("svg")
        .attr("width", figureEDimensions.width)
        .attr("height", figureEDimensions.height)
        .attr(
            "y",
            figureADimensions.height +
                figureEDimensions.height +
                figureCDimensions.height,
        )

    debugColor(svg, "#CCCCCC")
    debugBox(svg, figureEDimensions)

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureEDimensions.bottom}px)`)
}

// ================
// === FIGURE F ===
// ================

let figureFDimensions = {
    width: dimensions.width / 3,
    height: dimensions.height / 3,
    padding: { ...dimensions.padding },
}
figureFDimensions = {
    ...figureFDimensions,
    top: figureFDimensions.padding.top,
    left: figureFDimensions.padding.left,
    right: figureFDimensions.width - figureFDimensions.padding.right,
    bottom: figureFDimensions.height - figureFDimensions.padding.bottom,
}

function figureF(dataset) {
    let datasetLineage1592 = dataset.filter((d) => +d.track_id === 1592)

    const xAccessor = (d) => +d.position_x_t
    const yAccessor = (d) => +d.position_y_t

    const xScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetLineage1592, xAccessor)])
        .range([figureFDimensions.left, figureFDimensions.right])

    const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(datasetLineage1592, yAccessor)])
        .range([figureFDimensions.top, figureFDimensions.bottom])

    const xAccessorScale = (d) => xScale(xAccessor(d))
    const yAccessorScale = (d) => yScale(yAccessor(d))

    const svg = dashboard
        .append("svg")
        .attr("width", figureFDimensions.width)
        .attr("height", figureFDimensions.height)
        .attr("x", figureEDimensions.width)
        .attr("y", dimensions.height - figureFDimensions.height)

    debugColor(svg, "#DDDDDD")
    debugBox(svg, figureFDimensions)

    const line = d3.line().x(xAccessorScale).y(yAccessorScale)

    const segmentPaths = Object.groupBy(datasetLineage1592, (d) => d.seg_id)
    for (const array of Object.values(segmentPaths)) {
        svg.append("path")
            .attr("d", line(array))
            .attr("stroke", "steelblue")
            .attr("stroke-width", 2)
            .attr("fill", "none")
    }

    const xAxisGen = d3.axisBottom(xScale)
    svg.append("g")
        .call(xAxisGen)
        .style("transform", `translateY(${figureFDimensions.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append("g")
        .call(yAxisGen)
        .style("transform", `translateX(${figureFDimensions.left}px)`)
}
