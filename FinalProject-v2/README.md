# Seattle Connected by Water

Jingtian Wang (Cris) · GEOG 458 Final Project (expanded version)

## Question

How do six ferry routes differ in distance, ridership, and travel mode? The project compares two downtown Seattle routes and four other Washington State Ferries crossings in 2024 and 2025.

## Data

- [WSDOT ferry routes (lines)](https://data.wsdot.wa.gov/arcgis/rest/services/Shared/FerryRoutes/MapServer/1)
- [WSDOT ferry terminals (points)](https://data.wsdot.wa.gov/arcgis/rest/services/Shared/FerryRoutes/MapServer/0)
- [2024 WSF annual rider segment report](data/sources/ridership_2024.pdf), pp. 1–2
- [2025 WSF annual rider segment report](data/sources/ridership_2025.pdf), pp. 1–2
- [Mapbox feature-state example](https://docs.mapbox.com/mapbox-gl-js/example/hover-styles/)

The original GIS data was downloaded in GeoJSON format. `prepare_data.py` joins values transcribed from the annual reports to six matching lines and eleven terminals. It calculates geographic lengths, straight-line distances, annual growth and foot passenger shares. The CSV and two regional GeoJSON files contain the results.

Total riders is the WSF report total (vehicles counted once, vehicle passengers, and foot passengers). Growth is the percentage change from 2024 to 2025. Foot passenger share divides foot passengers by total riders. Group shares use summed counts, not averages of percentages. Distances are estimated with the Haversine formula along the mapped lines; the line length divided by direct distance is a geometric ratio, not operational efficiency.

## Design

The main map and ranking chart change with the selected metric. Selecting a route updates the charts and text. Two local maps compare the Seattle and northern crossings using the same scale. The project uses HTML, CSS, JavaScript, Mapbox GL JS, Python, and GeoJSON. The charts use HTML and SVG.

## Limits

Six routes are not the whole system. The two years show observed use, not unmet demand or the cause of growth. Service frequency, capacity, costs, travel time and trip purpose are not measured. GIS geometry is a snapshot and is not an official sailing distance.

## Local preview

Open index.html using a local web server (such as VS Code Live Server). The public Mapbox token is read from config.js. No private token is needed.

## Live map (after deployment)

https://crisov617.github.io/geog458-labs/FinalProject-v2/index.html
