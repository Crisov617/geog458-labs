import json
import math
import csv
from pathlib import Path

folder = Path(__file__).parent / "data"

# WSDOT annual reports, pages 1 and 2
# Total riders, vehicles, vehicle passengers, foot passengers
records = {
    "Seattle to Bainbridge Island": {
        "terminals": ["Seattle Pier 52", "Bainbridge Island"],
        "2024": [4905490, 1594309, 1241189, 2069992],
        "2025": [5217546, 1626098, 1344128, 2247320]
    },
    "Seattle to Bremerton": {
        "terminals": ["Seattle Pier 52", "Bremerton"],
        "2024": [990435, 362529, 179628, 448278],
        "2025": [1306263, 457025, 241140, 608098]
    },
    "Edmonds to Kingston": {
        "terminals": ["Edmonds", "Kingston"],
        "2024": [3737516, 1906862, 1285206, 545448],
        "2025": [3863436, 1992765, 1309219, 561452]
    },
    "Mukilteo to Clinton": {
        "terminals": ["Mukilteo", "Clinton"],
        "2024": [3678921, 2082705, 1345350, 250866],
        "2025": [3711504, 2108135, 1336617, 266752]
    },
    "Port Townsend to Coupeville": {
        "terminals": ["Port Townsend", "Coupeville"],
        "2024": [694636, 318547, 262563, 113526],
        "2025": [727208, 334462, 278237, 114509]
    },
    "Point Defiance to Tahlequah": {
        "terminals": ["Point Defiance", "Tahlequah"],
        "2024": [960478, 537408, 325032, 98038],
        "2025": [960584, 538406, 324682, 97496]
    }
}

def load(name):
    return json.loads((folder / name).read_text())["features"]

def save(name, features):
    data = {
        "type": "FeatureCollection",
        "features": features
    }
    (folder / name).write_text(json.dumps(data, indent=2))

def distance(a, b):
    lon1, lat1 = map(math.radians, a[:2])
    lon2, lat2 = map(math.radians, b[:2])

    h = (
        math.sin((lat2 - lat1) / 2)**2
        + math.cos(lat1) * math.cos(lat2)
        * math.sin((lon2 - lon1) / 2)**2
    )

    return 6371.0088 * 2 * math.asin(min(1, math.sqrt(h)))

def route_length(geometry):
    if geometry["type"] == "LineString":
        lines = [geometry["coordinates"]]
    elif geometry["type"] == "MultiLineString":
        lines = geometry["coordinates"]
    else:
        raise ValueError("Unexpected route geometry")

    return sum(
        distance(a, b)
        for line in lines
        for a, b in zip(line, line[1:])
    )

all_routes = load("ferry_routes.geojson")
all_terminals = load("ferry_terminals.geojson")

terminal_names = set()

for record in records.values():
    terminal_names.update(record["terminals"])

terminals = [
    f for f in all_terminals
    if f["properties"].get("Display") in terminal_names
]

assert len(terminals) == 11

coords = {
    f["properties"]["Display"]: f["geometry"]["coordinates"]
    for f in terminals
}

routes = []
table = []

for i, (name, record) in enumerate(records.items(), 1):
    matches = [
        f for f in all_routes
        if f["properties"].get("Display") == name
    ]

    assert len(matches) == 1, name

    feature = matches[0]
    feature["id"] = i

    start, end = record["terminals"]

    length = route_length(feature["geometry"])
    direct = distance(coords[start], coords[end])

    p = {
        "name": name,
        "start": start,
        "end": end,
        "distance_km": round(length, 2),
        "direct_km": round(direct, 2),
        "distance_ratio": round(length / direct, 3)
    }

    for year in ["2024", "2025"]:
        total, vehicles, passengers, foot = record[year]

        assert total == vehicles + passengers + foot

        p["riders_" + year] = total
        p["vehicles_" + year] = vehicles
        p["vehicle_passengers_" + year] = passengers
        p["foot_" + year] = foot
        p["foot_share_" + year] = round(foot / total * 100, 2)

    p["growth"] = round(
        (p["riders_2025"] / p["riders_2024"] - 1) * 100, 2
    )

    feature["properties"].update(p)

    routes.append(feature)
    table.append(p)

    print(name)
    print("  Distance:", p["distance_km"], "km")
    print("  2025 riders:", format(p["riders_2025"], ","))
    print("  Growth:", p["growth"], "%")
    print("  Foot passenger share:", p["foot_share_2025"], "%")

save("regional_routes.geojson", routes)
save("regional_terminals.geojson", terminals)

with open(folder / "route_statistics.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=list(table[0].keys()))
    writer.writeheader()
    writer.writerows(table)

print("\nSuccess:", len(routes), "routes,", len(terminals), "terminals.")
