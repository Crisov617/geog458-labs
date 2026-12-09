// Lab 7: Seattle Waterfront Story
// Configuration structure inspired by https://github.com/mapbox/storytelling

var config = {
    accessToken: 'pk.eyJ1IjoiY3JpczYxNyIsImEiOiJjbXY5dTZ3M3QwNDZ0MnpwbTRnNXRpcnkwIn0.QsDI72-f_N5lSxClCaZ8cQ',
    style: 'mapbox://styles/mapbox/light-v11',
    theme: 'light',
    showMarkers: true,
    markerColor: '#147d72',
    transitionDuration: 2000,

    title: 'Seattle Connected by Water',
    subtitle: 'How does Seattle’s waterfront connect the city to the surrounding region?',
    byline: 'By Jingtian Wang (Cris) · GEOG 458',
    footer: 'Sources: Washington State Ferries (WSDOT), U.S. Army Corps of Engineers — Ballard Locks, and Seattle Parks and Recreation — Alki Beach Park. Image credit: Elliott Bay Waterfront photo from Tripadvisor: https://www.tripadvisor.com/Attraction_Review-g60878-d103257-Reviews-Elliott_Bay_Waterfront-Seattle_Washington.html',

    chapters: [
        {
            id: 'elliott-bay',
            label: 'Overview',
            alignment: 'left',
            title: '01. Seattle and Elliott Bay',
            image: './images/seattle-waterfront.jpg',
            imageAlt: 'View of the Seattle skyline and waterfront across Elliott Bay',
            description: 'Seattle is built next to Elliott Bay, so water is an important part of how the city connects with nearby places. This story looks at three different waterfront locations and asks how each one creates a different kind of connection.',
            location: {
                center: [-122.365, 47.610],
                zoom: 11,
                pitch: 0,
                bearing: 0
            },
            mapAnimation: 'flyTo',
            onChapterEnter: [],
            onChapterExit: []
        },

        {
            id: 'colman-dock',
            label: 'Colman Dock',
            alignment: 'right',
            title: '02. Ferries Connect Downtown Seattle',
            image: '',
            imageAlt: '',
            description: 'Colman Dock is located directly on the downtown Seattle waterfront. Washington State Ferries operates routes from Seattle to Bainbridge Island and Bremerton. This makes the waterfront more than the edge of the city. It also works as a transportation connection across Puget Sound.',
            location: {
                center: [-122.338, 47.602],
                zoom: 15,
                pitch: 40,
                bearing: -20
            },
            mapAnimation: 'flyTo',
            onChapterEnter: [],
            onChapterExit: []
        },

        {
            id: 'ballard-locks',
            label: 'Ballard Locks',
            alignment: 'left',
            title: '03. Connecting Salt Water and Fresh Water',
            image: '',
            imageAlt: '',
            description: 'The Ballard Locks show a different type of connection. They connect the waters of Lake Washington, Lake Union, and Salmon Bay with Puget Sound. Boats can move between Seattle’s inland waterways and the salt water outside the city. This expands the idea of the waterfront beyond downtown.',
            location: {
                center: [-122.397, 47.668],
                zoom: 15,
                pitch: 45,
                bearing: 20
            },
            mapAnimation: 'flyTo',
            onChapterEnter: [],
            onChapterExit: []
        },

        {
            id: 'alki',
            label: 'Alki',
            alignment: 'center',
            title: '04. Seeing the Waterfront as One System',
            image: '',
            imageAlt: '',
            description: 'Alki Beach sits across Elliott Bay from downtown Seattle. From this side of the bay, the waterfront looks less like one single place and more like a connected system. Ferries, inland waterways, parks, and neighborhoods all use the same water in different ways. Together, these places show how water connects Seattle instead of simply surrounding it.',
            location: {
                center: [-122.405, 47.581],
                zoom: 13.5,
                pitch: 25,
                bearing: 15
            },
            mapAnimation: 'flyTo',
            onChapterEnter: [],
            onChapterExit: []
        }
    ]
};