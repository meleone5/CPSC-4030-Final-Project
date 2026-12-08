export const d3 = window.d3

const enableDebugColor = false
export function debugColor(svg, color) {
    if (!enableDebugColor) return
    svg.append("rect")
        .attr("width", "100%")
        .attr("height", "100%")
        .attr("fill", color)
}

const enableDebugBox = false
export function debugBox(svg, dimensions) {
    if (!enableDebugBox) return

    if (!(dimensions.right > dimensions.left))
        console.warn("right should be greater than left")
    if (!(dimensions.bottom > dimensions.top))
        console.warn("bottom should be greater than top")

    svg.append("rect")
        .attr("x", dimensions.left)
        .attr("y", dimensions.top)
        .attr("width", dimensions.right - dimensions.left)
        .attr("height", dimensions.bottom - dimensions.top)
        .attr("stroke", "red")
        .attr("stroke-width", "2px")
        .attr("fill", "none")

    svg.append("rect")
        .attr("width", dimensions.width)
        .attr("height", dimensions.height)
        .attr("stroke", "blue")
        .attr("stroke-width", "2px")
        .attr("fill", "none")
}

export function stop() {
    throw new Error("STOP")
}
