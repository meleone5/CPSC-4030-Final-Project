const ratio = 0.975
const padding = 30
export let dimensions = {
    width: window.innerWidth * ratio,
    height: window.innerHeight * ratio,
    padding: {
        top: padding,
        left: padding,
        right: padding,
        bottom: padding,
    },
}
dimensions = {
    ...dimensions,
    top: dimensions.padding.top,
    left: dimensions.padding.left,
    right: dimensions.width - dimensions.padding.right,
    bottom: dimensions.height - dimensions.padding.bottom,
}

export let figureADimensions = {
    width: (dimensions.width * 3) / 4,
    height: dimensions.height / 4,
    padding: { ...dimensions.padding },
}
figureADimensions = {
    ...figureADimensions,
    top: figureADimensions.padding.top,
    left: figureADimensions.padding.left,
    right: figureADimensions.width - figureADimensions.padding.right,
    bottom: figureADimensions.height - figureADimensions.padding.bottom,
}

export let figureBDimensions = {
    width: (dimensions.width * 3) / 4,
    height: dimensions.height / 8,
    padding: { ...dimensions.padding },
}
figureBDimensions = {
    ...figureBDimensions,
    top: figureBDimensions.padding.top,
    left: figureBDimensions.padding.left,
    right: figureBDimensions.width - figureBDimensions.padding.right,
    bottom: figureBDimensions.height - figureBDimensions.padding.bottom,
}

export let figureCDimensions = {
    width: (dimensions.width * 3) / 4,
    height: dimensions.height / 4,
    padding: { ...dimensions.padding },
}
figureCDimensions = {
    ...figureCDimensions,
    top: figureCDimensions.padding.top,
    left: figureCDimensions.padding.left,
    right: figureCDimensions.width - figureCDimensions.padding.right,
    bottom: figureCDimensions.height - figureCDimensions.padding.bottom,
}

export let figureDDimensions = {
    width: dimensions.width / 4,
    height: dimensions.height - dimensions.width / 4,
    padding: {
        ...dimensions.padding,
        left: 40,
    },
}
figureDDimensions = {
    ...figureDDimensions,
    top: figureDDimensions.padding.top,
    left: figureDDimensions.padding.left,
    right: figureDDimensions.width - figureDDimensions.padding.right,
    bottom: figureDDimensions.height - figureDDimensions.padding.bottom,
}

export let figureEDimensions = {
    width: (dimensions.width * 3) / 4,
    height: (dimensions.height * 3) / 8,
    padding: { ...dimensions.padding },
}
figureEDimensions = {
    ...figureEDimensions,
    top: figureEDimensions.padding.top,
    left: figureEDimensions.padding.left,
    right: figureEDimensions.width - figureEDimensions.padding.right,
    bottom: figureEDimensions.height - figureEDimensions.padding.bottom,
}

export let figureFDimensions = {
    width: dimensions.width / 4,
    height: dimensions.width / 4,
    padding: { ...dimensions.padding },
}
figureFDimensions = {
    ...figureFDimensions,
    top: figureFDimensions.padding.top,
    left: figureFDimensions.padding.left,
    right: figureFDimensions.width - figureFDimensions.padding.right,
    bottom: figureFDimensions.height - figureFDimensions.padding.bottom,
}
