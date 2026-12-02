import { dimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { figureA } from "./figureA.js"
import { figureB } from "./figureB.js"
import { figureC } from "./figureC.js"
import { figureD } from "./figureD.js"
import { figureF } from "./figureF.js"
import { figureE } from "./figureE.js"

const dashboard = d3
    .select("#dashboard")
    .attr("width", dimensions.width)
    .attr("height", dimensions.height)

debugColor(dashboard, "#EEEEEE")
debugBox(dashboard, dimensions)

d3.csv("data/per_frame.csv").then((dataset) => {
    figureA(dataset, dashboard)
    figureB(dataset, dashboard)
})

d3.csv("data/segments.csv").then((dataset) => {
    figureC(dataset, dashboard)
    figureD(dataset, dashboard)
})

d3.csv("data/cells.csv").then((dataset) => {
    figureF(dataset, dashboard)
})

d3.csv("data/GT/MCF10A/GT_FLD_102.csv").then((dataset) => {
    figureE(dataset, dashboard)
})
