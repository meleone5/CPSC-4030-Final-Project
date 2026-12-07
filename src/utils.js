export function groupByFrame(dataset) {
    return Object.values(Object.groupBy(dataset, (d) => +d.frame_t))
}

export function getDisplacementByFrame(datasetByFrame) {
    const displacementByFrame = []
    for (let i = 0; i < datasetByFrame.length; i++) {
        let num = 0
        for (const entry of datasetByFrame[i]) {
            num += +entry.DISPLACEMENT
        }
        num /= datasetByFrame[i].length
        displacementByFrame.push({ displacement: num })
    }
    return displacementByFrame
}

export function getCellLineages(dataset) {
    let lineages = new Map()
    for (const entry of dataset) {
        lineages.set(+entry.cell_id, {
            x: +entry.position_x_t,
            y: +entry.position_y_t,
            status: entry.FUTURE_STATUS,
            lineage: getLineageId(lineages, entry),
        })
    }
    return Array.from(lineages, ([key, value]) => ({
        cell_id: key,
        ...value,
    }))
}

function getLineageId(lineages, entry) {
    if (+entry.PARENT_ID === -1) {
        return +entry.cell_id
    } else {
        if (lineages.get(+entry.PARENT_ID).status === "divided") {
            return +entry.cell_id
        } else {
            return lineages.get(+entry.PARENT_ID).lineage
        }
    }
}
