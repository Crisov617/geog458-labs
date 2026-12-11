mapboxgl.accessToken = config.accessToken;

const blue = '#377b94';
const orange = '#d58a39';
const navy = '#173b4d';
const systemTotals = {2024: 19148681, 2025: 20108545};
const yearInput = document.getElementById('year');
const metricInput = document.getElementById('metric');
const byId = id => document.getElementById(id);
const number = n => n.toLocaleString('en-US');
let routes = [];
let terminals = [];
let selectedId = null;
let mainBounds;
const views = [];

const metrics = {
    riders: {label: 'Total riders', max: 6000000, unit: 'riders'},
    growth: {label: 'Annual growth', max: 35, unit: '%'},
    foot_share: {label: 'Foot passenger share', max: 50, unit: '%'},
    distance: {label: 'Mapped route length', max: 30, unit: 'km'}
};

function property() {
    const metric = metricInput.value;
    if (metric === 'riders' || metric === 'foot_share') return metric + '_' + yearInput.value;
    return metric === 'distance' ? 'distance_km' : 'growth';
}

function valueLabel(value, metric) {
    if (metric === 'riders') return number(value);
    if (metric === 'distance') return value.toFixed(2) + ' km';
    return (metric === 'growth' && value > 0 ? '+' : '') + value.toFixed(2) + '%';
}

function shortName(feature) {
    return feature.properties.name.replace(' to ', ' – ');
}

function getBounds(features) {
    const bounds = new mapboxgl.LngLatBounds();
    features.forEach(f => {
        const g = f.geometry;
        const lines = g.type === 'LineString' ? [g.coordinates] : g.coordinates;
        lines.forEach(line => line.forEach(c => bounds.extend(c.slice(0, 2))));
    });
    return bounds;
}

function makeMap(container, interactive) {
    const m = new mapboxgl.Map({
        container: container,
        style: 'mapbox://styles/mapbox/light-v11',
        projection: 'mercator',
        center: [-122.55, 47.7],
        zoom: 8,
        interactive: interactive
    });
    m.addControl(new mapboxgl.ScaleControl({unit: 'metric'}), 'bottom-left');
    if (interactive) {
        m.addControl(new mapboxgl.NavigationControl(), 'top-right');
        m.scrollZoom.disable();
    }
    return m;
}

function collection(features) {
    return {type: 'FeatureCollection', features: features};
}

// All maps use the same metric and selection.
function updateMap(m) {
    if (!m.getLayer('routes')) return;
    const max = metrics[metricInput.value].max;
    m.setPaintProperty('routes', 'line-width', [
        'interpolate', ['linear'], ['get', property()],
        0, 1, max, 12
    ]);
    m.setFilter('selected', ['==', ['id'], selectedId]);
    m.setPaintProperty('selected', 'line-width', [
        'interpolate', ['linear'], ['get', property()],
        0, 1, max, 12
    ]);
}

function addLayers(m, routeList, terminalList, padding) {
    if (m.getLayer('water')) m.setPaintProperty('water', 'fill-color', '#c7dfe9');
    m.addSource('ferry-routes', {type: 'geojson', data: collection(routeList)});
    m.addSource('ferry-terminals', {type: 'geojson', data: collection(terminalList)});
    const layout = {'line-cap': 'round', 'line-join': 'round'};
    m.addLayer({id: 'routes', type: 'line', source: 'ferry-routes', layout: layout,
        paint: {'line-color': blue, 'line-width': 4, 'line-opacity': 0.9}});
    m.addLayer({id: 'selected', type: 'line', source: 'ferry-routes', layout: layout,
        filter: ['==', ['id'], selectedId], paint: {'line-color': orange, 'line-width': 4}});
    m.addLayer({id: 'route-hover', type: 'line', source: 'ferry-routes', layout: layout,
        paint: {'line-color': navy, 'line-width': 15, 'line-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.24, 0]}});
    m.addLayer({id: 'terminals', type: 'circle', source: 'ferry-terminals',
        paint: {'circle-radius': 5, 'circle-color': navy, 'circle-stroke-color': 'white', 'circle-stroke-width': 1.5}});
    m.addLayer({id: 'terminal-labels', type: 'symbol', source: 'ferry-terminals',
        layout: {'text-field': ['get', 'Display'], 'text-size': 11, 'text-offset': [0, 1.2], 'text-anchor': 'top'},
        paint: {'text-color': navy, 'text-halo-color': 'white', 'text-halo-width': 1.5}});
    m.fitBounds(getBounds(routeList), {padding: padding, duration: 0, maxZoom: 12});
    views.push(m);
    updateMap(m);
}

function drawBar(label, value, max, cls, formatted) {
    return `<div class="bar-label"><span>${label}</span><span>${formatted}</span></div>
        <div class="track"><div class="bar ${cls}" style="width:${Math.min(100, value / max * 100)}%"></div></div>`;
}

function routeButton(feature, content, cls = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'route-button ' + cls;
    button.classList.toggle('active', feature.id === selectedId);
    button.setAttribute('aria-pressed', String(feature.id === selectedId));
    button.innerHTML = content;
    button.onclick = () => selectRoute(feature.id);
    return button;
}

function renderRanking() {
    const metric = metricInput.value;
    const meta = metrics[metric];
    const key = property();
    const sorted = [...routes].sort((a, b) => b.properties[key] - a.properties[key]);
    const box = byId('rank-chart');
    box.innerHTML = '';
    byId('ranking-title').textContent = meta.label + (metric === 'riders' || metric === 'foot_share' ? ' · ' + yearInput.value : '');
    byId('rank-max').textContent = metric === 'riders' ? '6M' : meta.max + ' ' + meta.unit;
    byId('width-legend').textContent = 'Line width scale: 0 to ' + number(meta.max) + ' ' + meta.unit + ' (1–12 pixels).';
    sorted.forEach(f => {
        box.appendChild(routeButton(f, drawBar(shortName(f), f.properties[key], meta.max, 'rank-bar', valueLabel(f.properties[key], metric))));
    });
}

function renderAnnual() {
    const box = byId('annual-chart');
    box.innerHTML = '';
    routes.forEach(f => {
        const p = f.properties;
        const content = `<div class="annual-name">${shortName(f)}</div>` +
            drawBar('2024', p.riders_2024, 6000000, 'year24', number(p.riders_2024)) +
            drawBar('2025', p.riders_2025, 6000000, 'year25', number(p.riders_2025));
        box.appendChild(routeButton(f, content, 'annual-row'));
    });
}

function renderSelected(f) {
    const p = f.properties;
    const y = yearInput.value;
    const total = p['riders_' + y];
    const foot = p['foot_share_' + y];
    byId('route-info').innerHTML = `<h3>${shortName(f)}</h3>
        <p><strong>${number(total)}</strong> riders in ${y}</p>
        <p>2024–2025 change: <strong>${valueLabel(p.growth, 'growth')}</strong></p>
        <p>Foot passenger share: <strong>${foot.toFixed(2)}%</strong></p>
        <p>Mapped route length: <strong>${p.distance_km.toFixed(2)} km</strong></p>`;
    const parts = [
        {label: 'Vehicles (one count each)', value: p['vehicles_' + y], color: '#6d8798'},
        {label: 'Vehicle passengers', value: p['vehicle_passengers_' + y], color: '#8cb8c8'},
        {label: 'Foot passengers', value: p['foot_' + y], color: '#d58a39'}
    ];
    byId('mix-title').textContent = shortName(f) + ' · ' + y;
    byId('mix-chart').innerHTML = '<div class="mix-bar">' + parts.map(part =>
        `<span style="width:${part.value / total * 100}%;background:${part.color}"></span>`).join('') + '</div>' + parts.map(part =>
        `<div class="mix-row"><span><i style="background:${part.color}"></i>${part.label}</span><strong>${(part.value / total * 100).toFixed(1)}%</strong></div>`).join('');
    byId('distance-chart').innerHTML = '<div class="distance-row">' + drawBar('Mapped route', p.distance_km, 30, 'mapped', p.distance_km.toFixed(2) + ' km') + '</div>' +
        '<div class="distance-row">' + drawBar('Straight line', p.direct_km, 30, 'direct', p.direct_km.toFixed(2) + ' km') + '</div>';
    byId('distance-note').textContent = 'The mapped distance is ' + p.distance_ratio.toFixed(2) + ' times the straight-line distance. Both bars use a 0–30 km scale.';
}

function renderScatter() {
    const year = yearInput.value;
    const x = km => 65 + km / 30 * 490;
    const y = riders => 225 - riders / 6000000 * 195;
    let svg = '<svg viewBox="0 0 590 280" role="img" aria-label="Scatter plot of route length and total riders">';
    for (let i = 0; i <= 6; i += 2) {
        svg += `<line x1="65" y1="${y(i * 1000000)}" x2="555" y2="${y(i * 1000000)}" stroke="#dce3e6"/><text x="55" y="${y(i * 1000000) + 4}" text-anchor="end" font-size="12" fill="#596d76">${i}M</text>`;
    }
    for (let i = 0; i <= 30; i += 5) {
        svg += `<text x="${x(i)}" y="245" text-anchor="middle" font-size="12" fill="#596d76">${i}</text>`;
    }
    svg += '<path d="M65 30V225H555" fill="none" stroke="#80929b"/><text x="310" y="270" text-anchor="middle" font-size="13" fill="#263940">Mapped route length (km)</text><text x="12" y="16" font-size="12" fill="#263940">Riders</text>';
    routes.forEach(f => {
        const p = f.properties;
        const selected = f.id === selectedId;
        svg += `<circle data-id="${f.id}" cx="${x(p.distance_km)}" cy="${y(p['riders_' + year])}" r="${selected ? 9 : 7}" fill="${selected ? orange : blue}" stroke="white" stroke-width="1.5" style="cursor:pointer"><title>${shortName(f)}: ${p.distance_km} km, ${number(p['riders_' + year])} riders</title></circle>`;
    });
    byId('scatter-chart').innerHTML = svg + '</svg>';
    byId('scatter-title').textContent = 'Route length and annual riders · ' + year;
    byId('scatter-chart').querySelectorAll('circle').forEach(c => c.onclick = () => selectRoute(Number(c.dataset.id)));
    const key = byId('scatter-key');
    key.innerHTML = '';
    routes.forEach(f => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = f.properties.end;
        button.classList.toggle('active', f.id === selectedId);
        button.setAttribute('aria-pressed', String(f.id === selectedId));
        button.onclick = () => selectRoute(f.id);
        key.appendChild(button);
    });
    const p = routes.find(f => f.id === selectedId).properties;
    byId('scatter-note').textContent = p.name + ': ' + p.distance_km.toFixed(2) + ' km, ' + number(p['riders_' + year]) + ' riders. Six observations are too few for a general conclusion about distance and demand.';
}

function groupShare(list, year) {
    const total = list.reduce((sum, f) => sum + f.properties['riders_' + year], 0);
    const foot = list.reduce((sum, f) => sum + f.properties['foot_' + year], 0);
    return (foot / total * 100).toFixed(1) + '%';
}

function updateSummary() {
    const year = yearInput.value;
    const total = y => routes.reduce((sum, f) => sum + f.properties['riders_' + y], 0);
    byId('total-label').textContent = 'Study routes · ' + year;
    byId('total').textContent = number(total(year));
    byId('growth-total').textContent = '+' + ((total('2025') / total('2024') - 1) * 100).toFixed(2) + '%';
    byId('share-label').textContent = 'Share of WSF riders · ' + year;
    byId('system-share').textContent = (total(year) / systemTotals[year] * 100).toFixed(1) + '%';
    const downtown = routes.filter(f => f.properties.start === 'Seattle Pier 52');
    const north = routes.filter(f => ['Edmonds', 'Mukilteo'].includes(f.properties.start));
    byId('seattle-note').textContent = 'In ' + year + ', foot passengers accounted for ' + groupShare(downtown, year) + ' of all reported riders on these two routes combined.';
    byId('north-note').textContent = 'In ' + year + ', the combined foot passenger share was ' + groupShare(north, year) + '. These crossings had a much smaller foot passenger share than the downtown routes.';
    byId('findings-text').innerHTML = `<p><strong>Volume:</strong> Seattle–Bainbridge had the highest ridership among the six routes in both years, reaching ${number(routes[0].properties.riders_2025)} in 2025.</p>
        <p><strong>Change:</strong> Seattle–Bremerton grew by ${routes[1].properties.growth.toFixed(2)}% from 2024 to 2025, the fastest growth in this sample. The reports alone cannot establish why.</p>
        <p><strong>Travel mode:</strong> In 2025 the two downtown routes had a combined foot passenger share of ${groupShare(downtown, '2025')}, compared with ${groupShare(north, '2025')} for Edmonds and Mukilteo combined. This shows different patterns of use, but not the reasons behind them.</p>`;
}

function selectRoute(id) {
    const f = routes.find(route => route.id === Number(id));
    if (!f) return;
    selectedId = f.id;
    views.forEach(updateMap);
    renderRanking();
    renderAnnual();
    renderSelected(f);
    renderScatter();
    updateSummary();
}

const map = makeMap('map', true);

async function readData(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Could not load ' + url);
    return response.json();
}

map.on('load', async () => {
    try {
        const routeData = await readData('./data/regional_routes.geojson');
        const terminalData = await readData('./data/regional_terminals.geojson');
        routes = routeData.features;
        terminals = terminalData.features;
        selectedId = routes[0].id;
        metrics.distance.max = Math.max(30, Math.ceil(Math.max(...routes.map(f => f.properties.distance_km)) / 10) * 10);
        mainBounds = getBounds(routes);
        addLayers(map, routes, terminals, 60);
        let hovered = null;
        const routeLayers = ['routes', 'selected', 'route-hover'];
        map.on('mousemove', e => {
            const hits = map.queryRenderedFeatures(e.point, {layers: routeLayers});
            const id = hits.length ? hits[0].id : null;
            if (id !== hovered) {
                if (hovered !== null) map.setFeatureState({source: 'ferry-routes', id: hovered}, {hover: false});
                if (id !== null) map.setFeatureState({source: 'ferry-routes', id: id}, {hover: true});
                hovered = id;
            }
            const points = map.queryRenderedFeatures(e.point, {layers: ['terminals']});
            map.getCanvas().style.cursor = hits.length || points.length ? 'pointer' : '';
        });
        map.getCanvas().addEventListener('mouseleave', () => {
            if (hovered !== null) map.setFeatureState({source: 'ferry-routes', id: hovered}, {hover: false});
            hovered = null;
        });
        map.on('click', e => {
            const points = map.queryRenderedFeatures(e.point, {layers: ['terminals']});
            if (points.length) {
                new mapboxgl.Popup().setLngLat(points[0].geometry.coordinates).setText(points[0].properties.Display).addTo(map);
                return;
            }
            const hits = map.queryRenderedFeatures(e.point, {layers: routeLayers});
            if (hits.length) selectRoute(hits[0].id);
        });
        byId('reset').onclick = () => map.fitBounds(mainBounds, {padding: 60, duration: 700, maxZoom: 12});
        yearInput.onchange = () => selectRoute(selectedId);
        metricInput.onchange = () => selectRoute(selectedId);
        [['seattle-map', ['Seattle Pier 52']], ['north-map', ['Edmonds', 'Mukilteo']]].forEach(([container, starts]) => {
            const list = routes.filter(f => starts.includes(f.properties.start));
            const names = list.flatMap(f => [f.properties.start, f.properties.end]);
            const points = terminals.filter(f => names.includes(f.properties.Display));
            const m = makeMap(container, false);
            m.on('load', () => addLayers(m, list, points, 42));
        });
        selectRoute(selectedId);
        byId('status').textContent = '6 routes and 11 terminals loaded.';
    } catch (error) {
        byId('status').textContent = 'Could not load the ferry data.';
        console.error(error);
    }
});
