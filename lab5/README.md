# Lab 5 — Seattle Vessel Traffic

## Study area and dates

For this lab, I selected Seattle Harbor and Elliott Bay as my study area. My AIS data is from April 2, 2023, and the data source is AccessAIS.

I chose this area mainly because I live in Seattle and I already know the waterfront area pretty well. I also thought Elliott Bay would be interesting because different kinds of vessels use the same general area. This gave me a chance to compare passenger, cargo, tanker, and other vessel movements in one map.

At first, I planned to use several days of data. I later changed the request to only one day because the dataset was becoming larger than I needed for this assignment. My final study area was about 58 square miles, and the estimated download size was about 0.02 GB. Using one day made the file easier to process and also made the animation run more smoothly.

AccessAIS stores its timestamps in UTC. My map converts the time into Seattle local time using the America/Los_Angeles time zone. On this date, Seattle was using PDT. This is why some local times on the map can appear on April 1 even though the AIS data request is for April 2 in UTC.
## Interpretation

Passenger, Cargo, Tanker, and Other vessels showed very different patterns on my map. Passenger had 28 selected paths, and many of them were connected to the Seattle waterfront and Elliott Bay. Cargo was much lighter, with 13 paths, and the routes looked more spread out.

Tanker traffic was the smallest group. At around 2:00 PM PDT, only 2 tanker paths were selected, so they were easy to miss compared with the other categories. Other vessels showed the biggest difference. At around 3:15 PM PDT, 474 paths were selected, with much denser movement around Ballard, Fremont, the waterfront, and nearby parts of Elliott Bay.

This comparison showed me why the filter is important. If all vessel types were shown at the same time, the large number of Other vessel paths could easily hide smaller patterns such as Cargo or Tanker traffic.

## Feature proposal for a potential user

One possible user of this map could be someone who works with ferry or port operations in Seattle. If this person notices an unusual path, they may want to know which vessel created it instead of only seeing an orange line on the map.

I looked at the deck.gl interactivity guide:

https://deck.gl/docs/developer-guide/interactivity

One feature I would add is a tooltip for individual vessel paths. A user could click or move the mouse over a path and see basic information such as the vessel name, vessel type, MMSI, and the data time.

I think this would make the map much more useful. Right now, the map is good for seeing general movement patterns, but it is harder to connect one path to one specific vessel. A tooltip would let the user start from the overall traffic pattern and then check a vessel when something looks unusual. For someone working with ferry or port traffic, this could make the map faster and easier to use.