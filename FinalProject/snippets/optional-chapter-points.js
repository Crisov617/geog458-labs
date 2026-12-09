// Optional extension: paste inside OPTIONAL LAYERS START / END, before Step 2.
// These points mark chapter centers; they are illustrative, not a research dataset.
map.addSource('chapter-points', {
    type: 'geojson',
    data: {
        type: 'FeatureCollection',
        features: config.chapters.map(chapter => ({
            type: 'Feature',
            properties: { title: chapter.title },
            geometry: { type: 'Point', coordinates: chapter.location.center }
        }))
    }
});
map.addLayer({
    id: 'chapter-points',
    type: 'circle',
    source: 'chapter-points',
    paint: {
        'circle-radius': 7,
        'circle-color': '#d46b38',
        'circle-opacity': 0,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1,
        'circle-stroke-opacity': 0
    }
});
