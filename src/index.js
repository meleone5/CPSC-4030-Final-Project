import { dimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { figureA } from "./figureA.js"
import { figureB } from "./figureB.js"
import { figureD } from "./figureD.js"
import { figureF } from "./figureF.js"
import { loadData } from "./loadData.js"
import { summary } from "./summary.js"

let trackIdFilter = 0
globalThis.setTrackIdFilterMethods = []
globalThis.setTrackIdFilter = (trackId, lineName) => {
    trackIdFilter = trackId
    for (const method of globalThis.setTrackIdFilterMethods) {
        method(trackId, lineName)
    }
}
globalThis.getTrackIdFilter = () => {
    return trackIdFilter
}

let storedRange = [-1, -1]
globalThis.updateFrameRangeMethods = []
globalThis.updateFrameRange = (range, callingBrush) => {
    storedRange = range
    for (const method of globalThis.updateFrameRangeMethods) {
        method(range, callingBrush)
    }
}

globalThis.getFrameRange = () => storedRange

globalThis.clearFrameRangeMethods = []
globalThis.clearFrameRange = (callingBrush) => {
    for (const method of globalThis.clearFrameRangeMethods) {
        method(callingBrush)
    }
}

const lineageStatus = new Map()
globalThis.setLineageStatusMethods = []
globalThis.setLineageStatus = (lineage, status) => {
    lineageStatus.set(lineage, status)
    for (const method of globalThis.setLineageStatusMethods) {
        method(lineage, status)
    }
}
globalThis.getLineageStatus = (lineage) => {
    return lineageStatus.get(lineage)
}

globalThis.onHoverMethods = []
globalThis.onHover = (hoverEvent) => {
    for (const method of globalThis.onHoverMethods) {
        method(hoverEvent)
    }
}

const dashboard = d3
    .select("#dashboard")
    .attr("width", "100%")
    .attr("height", "100%")

debugColor(dashboard, "#ABCDEF")
debugBox(dashboard, dimensions)

loadData().then((dataset) => {
    d3.select("#loading").remove()
    figureA(dataset, dashboard)
    figureB(dataset, dashboard)
    //figureC(dataset.MCF10A["102"], dashboard)
    figureD(dataset, dashboard)
    //figureE(dataset.MCF10A["102"], dashboard)
    figureF(dataset, dashboard)
    summary(dataset.summary, dashboard)
})
