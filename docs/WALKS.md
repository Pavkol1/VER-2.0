# Walks from Stories

The six walks start at the hotel on Király utca 26. Each has four stops, with three intermediate waypoints so the entire sequence fits a Google Maps walking link on mobile. A separate link leads back from the final stop. Stop distances refer to the preceding leg. The displayed times exclude visits and the return journey.

| Link from the English site | Distance | Approx. walking | Character |
| --- | ---: | ---: | --- |
| [The river](../Ver3/neighbourhood.html?walk=danube#walks) | 1.9 km | 25 min | Basilica, Gresham Palace, Little Princess, Gerbeaud |
| [Jewish Quarter](../Ver3/neighbourhood.html?walk=quarter#walks) | 0.8 km | 11 min | Rumbach, Rubik mural, Carl Lutz memorial, Dohány |
| [The arts](../Ver3/neighbourhood.html?walk=music#walks) | 1.2 km | 16 min | Opera, Mai Manó House, Liszt Ferenc tér, Liszt Academy |
| [Hidden Pest](../Ver3/neighbourhood.html?walk=garden#walks) | 1.8 km | 24 min | Török Bank House, Párisi Udvar, Károlyi Garden, Fekete |
| [After dark](../Ver3/neighbourhood.html?walk=evening#walks) | 1.3 km | 18 min | Gozsdu, Dobrumba, Szimpla Kert, Mazel Tov |
| [Parliament](../Ver3/neighbourhood.html?walk=parliament#walks) | 2.3 km | 31 min | Espresso Embassy, Kolodko’s frog, Parliament, Shoes memorial |

## Map data and maintenance

Paths retrieved on 17 December 2026 via [FOSSGIS pedestrian OSRM](https://routing.openstreetmap.de/). Coordinates and route geometries in [walks-data.js](../Ver3/assets/js/walks-data.js) are based on © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). CARTO provides the map tiles. There are no live routing requests while browsing the guide.

Each stop holds the approach path in Leaflet latitude, longitude order. Its final coordinate is the pedestrian waypoint nearest the stop. To refresh, start with the hotel and four waypoints in longitude, latitude order. Request the foot service at /routed-foot/route/v1/driving/ with overview=full, steps=true and geometries=geojson. Join the step coordinates within each leg, deduplicate adjacent points and reverse coordinate order. Use the returned metres and duration in minutes. Check the last point against the actual entrance or public viewing spot, particularly at the river and courtyard gates. The external [Google Maps link](https://developers.google.com/maps/documentation/urls/get-started) preserves stop order but its routing may differ.

These are editorial itineraries checked on maps. No on-foot inspection, opening-time guarantee or step-free access assessment was performed. The two routes using Gozsdu include a street alternative. Indoor visits are optional. Recheck street art, hospitality venues and temporary diversions before relying on them.

## Photos

Stop photos are in `Ver3/assets/photos/walks/`, about 960 px wide. The round pictures in the list of walks are separate 176 px files named `thumb-<id>.webp`, so the list never loads full photos. Netlify caches photos for a week: give a replacement a new filename, and update its author and licence in the `photos` object in [walks.js](../Ver3/assets/js/walks.js), which fills the photo credits.

## Editorial references

- [Downtown Pest walking guide](https://www.gotobuda.com/guides/downtown-pest-walking-guide), [Little Princess](https://www.gotobuda.com/attractions/little-princess-statue) and [Gerbeaud](https://gerbeaud.hu/en/contact/).
- [Budapest Info on the Jewish Quarter](https://budapestinfo.hu/en/the-historical-jewish-quarter), [District VII murals](https://budapestinfo.hu/en/take-a-walk-with-us-10-magnificent-firewall-paintings-in-district-7) and [the Jewish Quarter heritage walk](https://hungaryunlocked.com/budapest-jewish-quarter-walking-guide/).
- [Mai Manó House](https://www.maimano.hu/eng/about/the-house-mai-mano-house), [Liszt Academy](https://concert.lisztacademy.hu/venues) and [Andrássy Avenue walk](https://alleytale.com/en/walks/hungary/budapest/budapest-andrassy-avenue-to-heroes-square).
- [Budapest City Protection Association on Török Bankház](https://varosvedo.hu/2026/05/16/dr-horvath-peterne-meselo-hazak-a-torok-bankhaz/), [Pest passages](https://hungaryunlocked.com/budapest-hidden-courtyards-passages/) and [Time Out on Károlyi Garden](https://www.timeout.com/budapest/things-to-do/best-parks-in-budapest).
- [Budapest Info on ruin bars](https://budapestinfo.hu/en/61-must-see-ruin-bars-in-budapest) and [Budapest Field Guide](https://zarabudapest.com/guides/budapest-ruin-bars-guide/).
- [Budapest Info on Kolodko miniatures](https://budapestinfo.hu/en/10-fabulous-kolodko-statues-on-the-streets-of-budapest) and [Memorial Museums on the Shoes memorial](https://www.memorialmuseums.org/memorialmuseum/shoes-on-the-danube-promenade?locale=en).
