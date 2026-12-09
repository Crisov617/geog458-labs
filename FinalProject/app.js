mapboxgl.accessToken = config.accessToken;

const mapStyle = 'mapbox://styles/mapbox/light-v11';
const blue = '#377b94';
const orange = '#d58a39';

const map = new mapboxgl.Map({
    container: 'map',
    style: mapStyle,
    projection: 'mercator',
    center: [-122.46, 47.60],
    zoom: 10
});

map.addControl(new mapboxgl.NavigationControl());
map.addControl(new mapboxgl.ScaleControl({
    unit: 'metric'
}));

map.scrollZoom.disable();

function smallMap(container, center, zoom, location, name) {
    const m = new mapboxgl.Map({
        container: container,
        style: mapStyle,
        projection: 'mercator',
        center: center,
        zoom: zoom,
        interactive: false
    });

    m.addControl(new mapboxgl.ScaleControl({
        unit: 'metric'
    }));

    m.on('load', () => {
        if (m.getLayer('water')) {
            m.setPaintProperty('water', 'fill-color', '#c7dfe9');
        }
    });

    new mapboxgl.Marker({color: '#173b4d'})
        .setLngLat(location)
        .setPopup(new mapboxgl.Popup().setText(name))
        .addTo(m);
}

// Supplementary maps
smallMap('locks-map', [-122.39722, 47.66556], 14, [-122.39722, 47.66556], 'Ballard Locks');
smallMap('alki-map', [-122.380, 47.594], 11.5, [-122.402173, 47.582912], 'Alki Beach Park');

let routes = [];
let selectedId = null;
let hoveredId = null;
let chartMax = 30;

const bounds = new mapboxgl.LngLatBounds();

function bar(label, value, className = '') {
    return `
        <div class="bar-label">
            <span>${label}</span>
            <span>${value.toFixed(2)} km</span>
        </div>
        <div class="bar-track">
            <div class="bar ${className}"
                style="width: ${value / chartMax * 100}%">
            </div>
        </div>
    `;
}

// Update the map, charts and text
function selectRoute(id) {
    const route = routes.find(f => f.id === id);
    if (!route) return;

    if (selectedId !== null) {
        map.setFeatureState(
            {source: 'routes', id: selectedId},
            {selected: false}
        );
    }

    selectedId = id;

    map.setFeatureState(
        {source: 'routes', id: id},
        {selected: true}
    );

    document.querySelectorAll('.route-button').forEach(button => {
        const active = Number(button.dataset.id) === id;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });

    const p = route.properties;
    const difference = p.distance_km - p.direct_km;

    document.getElementById('distance-chart').innerHTML = `
        <div class="distance-row">
            ${bar('Mapped route', p.distance_km, 'mapped')}
        </div>
        <div class="distance-row">
            ${bar('Straight line', p.direct_km, 'direct')}
        </div>
    `;

    document.getElementById('route-info').innerHTML = `
        <h3>Seattle to ${p.destination}</h3>
        <p>The mapped ferry route is ${p.distance_km.toFixed(2)} km long.</p>
        <p>It is about ${difference.toFixed(2)} km longer than
        the straight-line distance between the terminals.</p>
    `;
}

map.on('load', async () => {
    if (map.getLayer('water')) {
        map.setPaintProperty('water', 'fill-color', '#c7dfe9');
    }

    try {
        const routeResponse = await fetch('./data/seattle_routes.geojson');
        const terminalResponse = await fetch('./data/seattle_terminals.geojson');

        if (!routeResponse.ok || !terminalResponse.ok) {
            throw new Error('Could not load ferry data');
        }

        const routeData = await routeResponse.json();
        const terminalData = await terminalResponse.json();

        routes = routeData.features;

        chartMax = Math.ceil(
            Math.max(...routes.map(f => f.properties.distance_km)) / 10
        ) * 10;

        map.addSource('routes', {
            type: 'geojson',
            data: routeData
        });

        map.addSource('terminals', {
            type: 'geojson',
            data: terminalData
        });

        map.addLayer({
            id: 'ferry-lines',
            type: 'line',
            source: 'routes',
            layout: {
                'line-cap': 'round',
                'line-join': 'round'
            },
            paint: {
                'line-color': [
                    'case',
                    ['boolean', ['feature-state', 'selected'], false],
                    orange,
                    blue
                ],
                'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false], 8,
                    ['boolean', ['feature-state', 'selected'], false], 6,
                    4
                ]
            }
        });

        map.addLayer({
            id: 'ferry-points',
            type: 'circle',
            source: 'terminals',
            paint: {
                'circle-radius': 6,
                'circle-color': '#173b4d',
                'circle-stroke-color': 'white',
                'circle-stroke-width': 2
            }
        });

        map.addLayer({
            id: 'terminal-labels',
            type: 'symbol',
            source: 'terminals',
            layout: {
                'text-field': ['get', 'Display'],
                'text-size': 12,
                'text-offset': [0, 1.2],
                'text-anchor': 'top'
            },
            paint: {
                'text-color': '#173b4d',
                'text-halo-color': 'white',
                'text-halo-width': 2
            }
        });

        routes.forEach(route => {
            const geometry = route.geometry;
            const lines = geometry.type === 'LineString'
                ? [geometry.coordinates]
                : geometry.coordinates;

            lines.forEach(line => {
                line.forEach(point => bounds.extend(point.slice(0, 2)));
            });
        });

        terminalData.features.forEach(feature => {
            bounds.extend(feature.geometry.coordinates.slice(0, 2));
        });

        map.fitBounds(bounds, {padding: 45, duration: 0});

        // Route comparison chart
        routes.forEach(route => {
            const button = document.createElement('button');

            button.className = 'route-button';
            button.dataset.id = route.id;
            button.innerHTML = bar(
                route.properties.destination,
                route.properties.distance_km
            );

            button.onclick = () => selectRoute(route.id);

            document.getElementById('route-chart').appendChild(button);
        });

        for (let i = 0; i <= chartMax; i += 10) {
            const tick = document.createElement('span');
            tick.textContent = i;
            document.getElementById('axis').appendChild(tick);
        }

        // Route hover using feature-state
        map.on('mousemove', 'ferry-lines', e => {
            if (!e.features.length) return;

            map.getCanvas().style.cursor = 'pointer';

            if (hoveredId !== null) {
                map.setFeatureState(
                    {source: 'routes', id: hoveredId},
                    {hover: false}
                );
            }

            hoveredId = e.features[0].id;

            map.setFeatureState(
                {source: 'routes', id: hoveredId},
                {hover: true}
            );
        });

        map.on('mouseleave', 'ferry-lines', () => {
            if (hoveredId !== null) {
                map.setFeatureState(
                    {source: 'routes', id: hoveredId},
                    {hover: false}
                );
            }

            hoveredId = null;
            map.getCanvas().style.cursor = '';
        });

        map.on('click', 'ferry-lines', e => {
            selectRoute(e.features[0].id);
        });

        map.on('click', 'ferry-points', e => {
            const feature = e.features[0];

            new mapboxgl.Popup()
                .setLngLat(feature.geometry.coordinates)
                .setText(feature.properties.Display)
                .addTo(map);
        });

        document.getElementById('reset').onclick = () => {
            map.fitBounds(bounds, {padding: 45, duration: 800});
        };

        selectRoute(routes[0].id);
        document.getElementById('map-status').hidden = true;

    } catch (error) {
        document.getElementById('map-status').textContent =
            'Could not load ferry data.';
        console.error(error);
    }
});
