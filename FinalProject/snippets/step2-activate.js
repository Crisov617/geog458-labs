// Paste inside map.on('load'), between STEP 2 START and STEP 2 END.
let activeIndex = -1;

// Optional Mapbox-template feature: change opacity on layers that already exist.
function setLayerOpacity(change) {
    const layer = map.getLayer(change.layer);
    if (!layer) {
        console.warn('Add this layer before using chapter hooks:', change.layer);
        return;
    }
    const properties = {
        fill: ['fill-opacity'],
        line: ['line-opacity'],
        circle: ['circle-opacity', 'circle-stroke-opacity'],
        symbol: ['icon-opacity', 'text-opacity'],
        raster: ['raster-opacity'],
        'fill-extrusion': ['fill-extrusion-opacity'],
        heatmap: ['heatmap-opacity']
    };
    (properties[layer.type] || []).forEach(property => {
        map.setPaintProperty(change.layer, property + '-transition', {
            duration: change.duration ?? 300
        });
        map.setPaintProperty(change.layer, property, change.opacity);
    });
}

function moveMap(index, immediately = false) {
    const chapter = config.chapters[index];
    map.stop(); // A new focus starts from the camera's current position.
    if (immediately || chapter.mapAnimation === 'jumpTo') {
        map.jumpTo(chapter.location);
        return;
    }
    const options = {
        ...chapter.location,
        duration: config.transitionDuration,
        essential: true, // Spatial movement is part of this story.
        easing: t => t * t * (3 - 2 * t)
    };
    if (chapter.mapAnimation === 'easeTo') map.easeTo(options);
    else map.flyTo(options);
}

function activateChapter(index, immediately = false) {
    if (index === activeIndex) return;
    if (activeIndex >= 0) {
        (config.chapters[activeIndex].onChapterExit || []).forEach(setLayerOpacity);
    }
    activeIndex = index;
    steps.forEach((step, i) => step.classList.toggle('active', i === index));
    links.forEach((link, i) => {
        if (i === index) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
    });
    (config.chapters[index].onChapterEnter || []).forEach(setLayerOpacity);
    moveMap(index, immediately);
}

document.body.classList.add('is-interactive');
activateChapter(0, true); // Initial focus; this does not start scroll detection.
