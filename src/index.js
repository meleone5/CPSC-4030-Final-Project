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

const lineageStatus = new Map()
const typeStatus = new Map()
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
        "stroke-opacity",
        cellTypeAllFalse(cellType) ? 1 : 0,
    )

    let allFalse = true
    for (const [lineage, status] of lineageStatus) {
        allFalse = allFalse && !status
        d3.selectAll(`.${lineage}`).attr("stroke-opacity", function () {
            return status ? 1 : d3.select(this).attr("original-opacity")
        })
    }

    if (allFalse) {
        for (const [lineage] of lineageStatus) {
            d3.selectAll(`.${lineage}`).attr("stroke-opacity", function () {
                return d3.select(this).attr("all-false-opacity")
            })
        }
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
    const updateCount = globalThis.updateFrameRangeMethods.length
    const clearCount = globalThis.clearFrameRangeMethods.length
    //figureC(dataset.MCF10A["102"], dashboard)
    //figureD(dataset.MCF10A.FLD_102, dashboard)
    //figureE(dataset.MCF10A["102"], dashboard)
   // figureF(dataset, dashboard)
   function updateDetails (cellType, fld){
    globalThis.clearFrameRange()
    d3.select("#figureD").remove()
    d3.select("#figureF").remove()
    globalThis.updateFrameRangeMethods.length = updateCount
    globalThis.clearFrameRangeMethods.length = clearCount
    const selectedData = dataset[cellType][fld]
    figureD(selectedData, dashboard)
    figureF(selectedData, dashboard)
}
updateDetails("MCF10A", "FLD_102")
summary(dataset.summary, dashboard, updateDetails)
})

