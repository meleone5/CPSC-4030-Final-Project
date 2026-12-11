export function groupByFrame(dataset) {
    return Object.values(Object.groupBy(dataset, (d) => +d.frame_t))
}

export function getDisplacementByFrame(datasetByFrame) {
    const displacementByFrame = []
    for (const frame of datasetByFrame) {
        let num = 0
        let skips = 0
        let frame_t = null
        for (const entry of frame) {
            frame_t = +entry.frame_t
            if (
                entry.DISPLACEMENT === "" ||
                !Number.isFinite(+entry.DISPLACEMENT)
            ) {
                skips++
                continue
            }
            num += +entry.DISPLACEMENT
        }
        num /= frame.length - skips
        if (isNaN(num)) num = 0
        displacementByFrame.push({ DISPLACEMENT: num, frame_t: frame_t })
    }
    return displacementByFrame
}

export function getCellLineages(dataset) {
    let lineages = new Map()
    for (const entry of dataset) {
        lineages.set(+entry.cell_id, {
            x: +entry.position_x_t,
            y: +entry.position_y_t,
            frame_t: +entry.frame_t,
            track_id: +entry.track_id,
            status: entry.FUTURE_STATUS,
            ANGLE_DEG: +entry.ANGLE_DEG,
            DISPLACEMENT: +entry.DISPLACEMENT,
            cell_lifecycle: entry.cell_lifecycle,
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
            displacement: lineageSteps[i].displacement,
        })
    }
    return lineageInformation
}

function getLineageFate(dataset, lineageGroups, i) {
    const group = lineageGroups[i]
    if (group[group.length - 1].frame_t !== groupByFrame(dataset).length) {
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
            return "#B8860B"
        default:
            console.warn(type)
            return "black"
    }
}

export function getCellType(lineageName) {
    return lineageName.substring(0, lineageName.lastIndexOf("-"))
}

export function drawX(svg, x, y) {
    svg.append("rect")
        .attr("x", x - 1)
        .attr("y", y - 4)
        .attr("width", 2)
        .attr("height", 8)
        .attr("transform-box", "fill-box")
        .attr("transform", `rotate(45, ${x}, ${y})`)
    svg.append("rect")
        .attr("x", x - 4)
        .attr("y", y - 1)
        .attr("width", 8)
        .attr("height", 2)
        .attr("transform-box", "fill-box")
        .attr("transform", `rotate(45, ${x}, ${y})`)
}

export function inBox(rect, x, y) {
    if (x < rect.left || x > rect.right) return false
    return !(y < rect.top || y > rect.bottom)
}
