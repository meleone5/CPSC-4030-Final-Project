import { dimensions } from "./dimensions.js"
import { d3, debugBox, debugColor, stop } from "./debug.js"
import { figureA } from "./figureA.js"
import { figureB } from "./figureB.js"
import { figureC } from "./figureC.js"
import { figureD } from "./figureD.js"
import { figureF } from "./figureF.js"
import { figureE } from "./figureE.js"
import { loadData } from "./loadData.js"

const dashboard = d3
    .select("#dashboard")
    .attr("width", "100%")
    .attr("height", "100%")

debugColor(dashboard, "#ABCDEF")
debugBox(dashboard, dimensions)

loadData().then((dataset) => {
    figureA(dataset.MCF10A["102"], dashboard)
    figureB(dataset.MCF10A["102"], dashboard)
    figureE(dataset.MCF10A["102"], dashboard)
    figureF(dataset.MCF10A["102"], dashboard)
})

stop()

d3.csv("data/segments.csv").then((dataset) => {
    figureC(dataset, dashboard)
    figureD(dataset, dashboard)
})
