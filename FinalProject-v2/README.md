# Seattle Connected by Water

Cris Wang  
GEOG 458 – Final Project Report  
University of Washington

## Project Background and Purpose

As a student living in Seattle, I usually think about transportation in terms of roads, buses, and light rail. However, Seattle's geographic location makes water an important part of its transportation network. This is why I decided to focus on ferry transportation for my final project. My original idea was to introduce Seattle's waterfront through different locations, including Colman Dock, the Ballard Locks, and Alki Beach. I later realized that this approach was mainly describing places rather than answering a geographic question. I wanted to understand not only where ferries travel but also how their usage differs across the region. My final project compares six ferry routes based on their distance, annual ridership, and the way passengers travel. The main audience includes local residents, college students, visitors, and people who are interested in Seattle's transportation system. I wanted to present the information in a way that people could understand without having much experience with GIS.

## Project Design and Data

I decided to build an interactive dashboard because I wanted users to have more control over the information they see. My design idea was to start with the entire study area and then allow users to focus on individual routes. The main map and ranking chart are placed next to each other, so users can compare geographic locations and numerical results at the same time. The charts below provide more detailed comparisons, while two smaller maps focus on different parts of the region. For the color design, I chose light blue for water and darker blue for ferry routes. Orange highlights the selected route, which helps users keep track of their selection. The width of each route changes based on the selected indicator. I also used points to represent ferry terminals and lines to represent ferry routes. I wanted the map to contain enough information without making the screen feel crowded. Users can change the year, select different indicators, and explore individual routes through either the maps or charts.

The main datasets come from the Washington State Department of Transportation (WSDOT). I used the official ferry route and terminal datasets in GeoJSON format, along with annual ridership reports from 2024 and 2025. The study includes six routes and eleven terminals. These routes accounted for about 78.5 percent of the total reported ridership in 2025. I used Python to select the geographic features that were relevant to my project and combine them with the annual statistics. I calculated the mapped route distance, the straight-line distance between terminals, the annual growth rate, and the foot passenger percentage. I saved the processed results in GeoJSON and CSV formats. One important detail is that the official reports count vehicles, vehicle passengers, and foot passengers separately. The total represents reported trips under WSDOT's counting method rather than the number of unique people. I wanted to make this clear because readers could easily misunderstand what the ridership numbers represent.

## Workflow and Main Findings

I started the project by using the basic structure from my Lab 7 Storymap. My first version included two ferry routes and mainly focused on comparing their distances. The maps and interactive functions worked, but the project still felt limited. After looking at other students' final projects, I noticed that many of them used geographic data to explore more detailed questions. This made me reconsider my own work. I decided to expand the project from two routes to six and include two years of transportation statistics. I created a separate project folder so that I could keep my original version while working on the new one. One challenge was organizing information from different sources. The GeoJSON files provided geographic locations, while the PDF reports provided numerical data. I used Python to connect these two types of information through the route names. Another challenge was keeping the maps, charts, and text connected. I used JavaScript to update the selected route across the dashboard and a Mapbox function called feature-state to highlight it. I tested the different controls and map interactions before finishing the updated website.

The results showed several differences that were not obvious from the geographic locations alone. The Seattle to Bainbridge Island route had the highest ridership among the six routes in both years. It reached about 5.2 million reported riders in 2025. The Seattle to Bremerton route had fewer riders, but its ridership increased by about 31.9 percent between 2024 and 2025. The most interesting finding for me was the difference in foot passenger percentages. In 2025, foot passengers accounted for about 43.8 percent of the total reported riders on the two downtown Seattle routes combined. However, the combined percentage for the Edmonds and Mukilteo routes was only about 10.9 percent. Before adding the passenger data, I had no way to see this difference through my original map. The scatter plot also shows that longer ferry routes do not always have more riders. These results made me think about how the location of a ferry terminal and its surrounding transportation network might influence the way people use ferries. However, my current data cannot directly explain these relationships.

## Reflection and Future Improvements

The biggest lesson I learned from this project was the difference between making a map and doing geographic analysis. At the beginning, I was mostly concerned about whether my website worked and whether it included the required functions. I spent time adjusting colors, adding markers, and testing interactions. However, a working website does not necessarily mean that it provides meaningful information. My first version helped people understand where ferries travel, but it did not tell them much about how the routes were used. Adding ridership data changed the direction of my project and gave each chart a clearer purpose. I also learned that I should not make conclusions just because two patterns appear to be related. My project only covers six routes and two years of data. It does not include ticket prices, ferry schedules, vessel capacity, or the reasons people travel. The distance calculations also do not measure actual sailing times or operating efficiency. If I continue this project, I would like to study the transportation options around each terminal. For example, I would be interested in exploring whether access to buses or light rail is related to higher foot passenger percentages. I think this would be a useful next step because it would connect ferry transportation with the larger transportation network. Overall, this project changed how I approach map design. Instead of starting with the functions I want to add, I would now start with the questions I want my map to answer.

## Project Links

- [Live Map](https://crisov617.github.io/geog458-labs/FinalProject-v2/index.html)
- [GitHub Repository](https://github.com/Crisov617/geog458-labs/tree/main/FinalProject-v2)

## Works Cited

Washington State Ferries. *Traffic Statistics Rider Segment Report: January 1–December 31, 2024*. Washington State Department of Transportation, 2025. [Annual Report](./data/sources/ridership_2024.pdf).

Washington State Ferries. *Traffic Statistics Rider Segment Report: January 1–December 31, 2025*. Washington State Department of Transportation, 2026. [Annual Report](./data/sources/ridership_2025.pdf).

Washington State Department of Transportation. *Ferry Routes*. https://data.wsdot.wa.gov/arcgis/rest/services/Shared/FerryRoutes/MapServer/1.

Washington State Department of Transportation. *Ferry Terminals*. https://data.wsdot.wa.gov/arcgis/rest/services/Shared/FerryRoutes/MapServer/0.

Mapbox. “Create a Hover Effect.” *Mapbox GL JS Documentation*, https://docs.mapbox.com/mapbox-gl-js/example/hover-styles/.