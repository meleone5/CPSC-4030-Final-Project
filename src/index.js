import { dimensions } from "./dimensions.js"
import { d3, debugBox, debugColor } from "./debug.js"
import { figureA } from "./figureA.js"
import { figureB } from "./figureB.js"
import { figureC } from "./figureC.js"
import { figureD } from "./figureD.js"
import { figureF } from "./figureF.js"
import { figureE } from "./figureE.js"
import { loadData } from "./loadData.js"
import { summary } from "./summary.js"
import { getCellType } from "./utils.js"

globalThis.trackIdFilter = -1

let storedRange = [-1, -1]
globalThis.updateFrameRangeMethods = []
globalThis.updateFrameRange = (range, callingBrush) => {
    storedRange = range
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

const lineageStatus = new Map()
const typeStatus = new Map()
globalThis.setLineageMethods = []
globalThis.setLineage = (lineage, status) => {
    const cellType = getCellType(lineage)

    lineageStatus.set(lineage, status)

    if (typeStatus.has(cellType)) {
        typeStatus.set(cellType, {
            ...typeStatus.get(cellType),
            [lineage]: status,
        })
    } else {
        typeStatus.set(cellType, { [lineage]: status })
    }

    d3.selectAll(`.${cellType}-AVG`).attr(
        "opacity",
        cellTypeAllFalse(cellType) ? 1 : 0,
    )

    let allFalse = true
    for (const [lineage, status] of lineageStatus) {
        allFalse = allFalse && !status
        d3.selectAll(`.${lineage}`).attr("opacity", function () {
            return status ? 1 : d3.select(this).attr("original-opacity")
        })
    }

    if (allFalse) {
        for (const [lineage] of lineageStatus) {
            d3.selectAll(`.${lineage}`).attr("opacity", function () {
                return d3.select(this).attr("all-false-opacity")
            })
        }
    }

    for (const method of globalThis.setLineageMethods) {
        method(storedRange, lineage, status)
    }

    function cellTypeAllFalse(cellType) {
        let allFalse = true
        for (const status of Object.values(typeStatus.get(cellType))) {
            allFalse = allFalse && !status
        }
        return allFalse
    }
}
globalThis.getLineage = (lineage) => {
    return lineageStatus.get(lineage)
}
globalThis.allFalse = () => {
    let allFalse = true
    for (const [, status] of lineageStatus) {
        allFalse = allFalse && !status
    }
    return allFalse
}
globalThis.lineageTypeAllFalse = (cellType) => {
    if (!typeStatus.has(cellType)) return true
    let allFalse = true
    for (const status of Object.values(typeStatus.get(cellType))) {
        allFalse = allFalse && !status
    }
    return allFalse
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
