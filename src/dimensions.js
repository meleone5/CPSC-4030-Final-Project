export let dimensions = {
    width: window.innerWidth,
    height: window.innerHeight,
    padding: {
        top: 30,
        left: 30,
        right: 30,
        bottom: 30,
    },
}
dimensions = {
    ...dimensions,
    top: dimensions.padding.top,
    left: dimensions.padding.left,
    right: dimensions.width - dimensions.padding.right,
    bottom: dimensions.height - dimensions.padding.bottom,
}

export let summaryDimensions = {
    width: (dimensions.width * 5) / 8,
    height: (dimensions.height * 3) / 8,
    padding: { ...dimensions.padding, left: 150, right: 10 },
}
summaryDimensions = {
    ...summaryDimensions,
    top: summaryDimensions.padding.top,
    left: summaryDimensions.padding.left,
    right: summaryDimensions.width - summaryDimensions.padding.right,
    bottom: summaryDimensions.height - summaryDimensions.padding.bottom,
}

export let figureADimensions = {
    width: (dimensions.width * 5) / 8,
    height: dimensions.height / 4,
    padding: {
        ...dimensions.padding,
        left: summaryDimensions.padding.left,
        right: summaryDimensions.padding.right,
    },
    y: summaryDimensions.height,
}
figureADimensions = {
    ...figureADimensions,
    top: figureADimensions.padding.top,
    left: figureADimensions.padding.left,
    right: figureADimensions.width - figureADimensions.padding.right,
    bottom: figureADimensions.height - figureADimensions.padding.bottom,
}

export let figureBDimensions = {
    width: (dimensions.width * 5) / 8,
    height: (dimensions.height * 9) / 24,
    padding: {
        ...dimensions.padding,
        top: 5,
        bottom: 20,
        left: summaryDimensions.padding.left,
        right: summaryDimensions.padding.right,
    },
    y: figureADimensions.y + figureADimensions.height,
}
figureBDimensions = {
    ...figureBDimensions,
    top: figureBDimensions.padding.top,
    left: figureBDimensions.padding.left,
    right: figureBDimensions.width - figureBDimensions.padding.right,
    bottom: figureBDimensions.height - figureBDimensions.padding.bottom,
}

export let figureDDimensions = {
    width: (dimensions.width * 3) / 8,
    height: dimensions.height - (dimensions.width * 3) / 8,
    padding: {
        ...dimensions.padding,
        left: 50,
        right: 180,
        bottom: 10,
    },
    x: figureADimensions.width,
}
figureDDimensions = {
    ...figureDDimensions,
    top: figureDDimensions.padding.top,
    left: figureDDimensions.padding.left,
    right: figureDDimensions.width - figureDDimensions.padding.right,
    bottom: figureDDimensions.height - figureDDimensions.padding.bottom,
}

export let figureEDimensions = {
    width: (dimensions.width * 5) / 8,
    height: (dimensions.height * 3) / 8,
    padding: { ...dimensions.padding },
    y: figureADimensions.height + figureBDimensions.height,
}
figureEDimensions = {
    ...figureEDimensions,
    top: figureEDimensions.padding.top,
    left: figureEDimensions.padding.left,
    right: figureEDimensions.width - figureEDimensions.padding.right,
    bottom: figureEDimensions.height - figureEDimensions.padding.bottom,
}

export let figureCDimensions = {
    width: (dimensions.width * 3) / 4,
    height: dimensions.height / 4,
    padding: { ...dimensions.padding },
    y:
        figureBDimensions.y +
        figureBDimensions.height +
        figureEDimensions.height,
}
figureCDimensions = {
    ...figureCDimensions,
    top: figureCDimensions.padding.top,
    left: figureCDimensions.padding.left,
    right: figureCDimensions.width - figureCDimensions.padding.right,
    bottom: figureCDimensions.height - figureCDimensions.padding.bottom,
}

export let figureFDimensions = {
    width: (dimensions.width * 3) / 8,
    height: (dimensions.width * 3) / 8,
    padding: { ...dimensions.padding, left: 50, bottom: 50 },
    x: figureEDimensions.width,
}
figureFDimensions = {
    ...figureFDimensions,
    top: figureFDimensions.padding.top,
    left: figureFDimensions.padding.left,
    right: figureFDimensions.width - figureFDimensions.padding.right,
    bottom: figureFDimensions.height - figureFDimensions.padding.bottom,
    y: dimensions.height - figureFDimensions.height,
}
