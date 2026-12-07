import { dimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { figureA } from "./figureA.js"
import { figureB } from "./figureB.js"
import { figureC } from "./figureC.js"
import { figureD } from "./figureD.js"
import { figureF } from "./figureF.js"
import { figureE } from "./figureE.js"
import { loadData } from "./loadData.js"

globalThis.updateFrameRangeMethods = []
globalThis.updateFrameRange = (range, callingBrush) => {
    for (const method of globalThis.updateFrameRangeMethods) {
        method(range, callingBrush)
    }
}

globalThis.clearFrameRangeMethods = []
globalThis.clearFrameRange = (callingBrush) => {
    for (const method of globalThis.clearFrameRangeMethods) {
        method(callingBrush)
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
    figureA(dataset.MCF10A["102"], dashboard)
    figureB(dataset.MCF10A["102"], dashboard)
    figureC(dataset.MCF10A["102"], dashboard)
    figureD(dataset.MCF10A["102"], dashboard)
    figureE(dataset.MCF10A["102"], dashboard)
    figureF(dataset.MCF10A["102"], dashboard)
})
