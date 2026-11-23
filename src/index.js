const d3 = window.d3;
const enableDebugColors = true;
const debugColor = (svg, color) => {
    if (!enableDebugColors) return
    svg.append('rect')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('fill', color)
}

const ratio = 15/16;
const padding = 30;
let dimensions = {
    width: 1920 * ratio,
    height: 1080 * ratio,
    padding: {
        top: padding,
        left: padding,
        right: padding,
        bottom: padding,
    }
}
dimensions = {
    ...dimensions,
    top: dimensions.padding.top,
    left: dimensions.padding.left,
    right: dimensions.width - dimensions.padding.right,
    bottom: dimensions.height - dimensions.padding.bottom,
}

const dashboard = d3.select('#dashboard')
    .attr('width', dimensions.width)
    .attr('height', dimensions.height)

debugColor(dashboard, '#EEEEEE')

d3.csv('data/per_frame.csv').then(dataset => {
    figureA(dataset)
    figureB(dataset)
})

function figureA(dataset) {
    let figureA = {
        width: dimensions.width * 2/3,
        height: dimensions.height * 3/8,
        padding: dimensions.padding,
    }
    figureA = {
        ...figureA,
        top: figureA.padding.top,
        left: figureA.padding.left,
        right: figureA.width - figureA.padding.right,
        bottom: figureA.height - figureA.padding.bottom,
    }

    const xAccessor = d => +d.frame_t
    const yAccessor = d => +d.cells

    const xScale = d3.scaleLinear()
        .domain([0, d3.max(dataset, xAccessor)])
        .range([figureA.left, figureA.right])

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(dataset, yAccessor)])
        .range([figureA.bottom, figureA.top])

    const xAccessorScale = d => xScale(xAccessor(d))
    const yAccessorScale = d => yScale(yAccessor(d))

    const svg = dashboard.append('svg')
        .attr('width', figureA.width)
        .attr('height', figureA.height)

    debugColor(svg, '#DDDDDD')

    const line = d3.line()
        .x(xAccessorScale)
        .y(yAccessorScale)

    svg.append('path')
        .attr('d', line(dataset))
        .attr('stroke', 'steelblue')
        .attr('stroke-width', 2)
        .attr('fill', 'none')

    const xAxisGen = d3.axisBottom(xScale)
    svg.append('g')
        .call(xAxisGen)
        .style('transform', `translateY(${figureA.bottom}px)`)

    const yAxisGen = d3.axisLeft(yScale)
    svg.append('g')
        .call(yAxisGen)
        .style('transform', `translateX(${figureA.left}px)`)
}

function figureB(dataset) {
    let figureB = {
        width: dimensions.width * 2/3,
        height: dimensions.height * 3/8,
        padding: dimensions.padding,
    }
    figureB = {
        ...figureB,
        top: figureB.padding.top,
        left: figureB.padding.left,
        right: figureB.width - figureB.padding.right,
        bottom: figureB.height - figureB.padding.bottom,
    }
}