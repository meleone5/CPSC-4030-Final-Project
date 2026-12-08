export function groupByFrame(dataset) {
    const frames = Object.groupBy(dataset, d => +d.frame_t)
    const lastFrame = Math.max(
        ...Object.keys(frames).map(Number)
    )
    return Array.from(
        {length:lastFrame + 1 },
        (_, i) => frames[i] || [] //fix
    )
    }
    //return Object.values(Object.groupBy(dataset, (d) => +d.frame_t))

export function getDisplacementByFrame(datasetByFrame) {
    const displacementByFrame = []
    for (let i = 0; i < datasetByFrame.length; i++) {
        let num = 0
        let skips = 0
        for (const entry of datasetByFrame[i]) {
            if (entry.DISPLACEMENT === "" || !Number.isFinite(+entry.DISPLACEMENT)) {
                skips++
                continue
            }
            num += +entry.DISPLACEMENT
        }
        const count = datasetByFrame[i].length - skips
        num = count > 0 ? num / count: NaN
        //num /= datasetByFrame[i].length - skips
        displacementByFrame.push({ DISPLACEMENT: num })
    }
    return displacementByFrame
}

export function getCellLineages(dataset) {
    let lineages = new Map()
    for (const entry of dataset) {
        lineages.set(+entry.cell_id, {
            x: +entry.position_x_t,
            y: +entry.position_y_t,
            origin: entry.lineage,
            frame_t: +entry.frame_t,
            status: entry.FUTURE_STATUS,
            ANGLE_DEG: +entry.ANGLE_DEG,
            DISPLACEMENT: entry.DISPLACEMENT === ""
            ? NaN
            : +entry.DISPLACEMENT,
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

export function constructLineageInformation(dataset) {
    const lineages = getCellLineages(dataset)
    const lineageGroups = Object.values(
        Object.groupBy(lineages, (d) => d.lineage),
    )
    const lineageSteps = getDisplacementByFrame(lineageGroups)

    const lineageInformation = []
    for (let i = 0; i < lineageGroups.length; i++) {
        lineageInformation.push({
            fate: getLineageFate(dataset, lineageGroups, i),
            length: lineageGroups[i].length,
            lineage: lineageGroups[i],
            displacement: lineageSteps[i].Displacement,
        })
    }
    return lineageInformation
}

function getLineageFate(dataset, lineageGroups, i) {
    const group = lineageGroups[i]
    if (group[group.length - 1].frame_t !== +dataset[dataset.length - 1].frame_t) {
        return group[group.length - 1].status
    } else {
        return "present_at_end"
    }
}

export function getColorFromCellType(type) {
    switch (type) {
        case "HEK293T":
            return "red"
        case "MCF10A":
            return "steelblue"
        case "MDA-MB-231":
            return "lime"
        case "U87":
            return "yellow"
        default:
            console.warn(type)
            return "black"
    }
}

export function getCellType(lineageName) {
    return lineageName.substring(0, lineageName.lastIndexOf("-"))
}
