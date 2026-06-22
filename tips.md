# General tips

## To self host your tiles - Use a tile server

### Some open source tile servers

- Martin:

  https://maplibre.org/martin/

  https://github.com/maplibre/martin

- Tegola:

  https://tegola.io/

  https://github.com/go-spatial/tegola

- Tileserver:

  https://github.com/maptiler/tileserver-gl

  https://maptiler-tileserver.readthedocs.io/en/latest/usage.html

### Tools for converting various geoData formats

- Tilemaker (preferred): https://github.com/systemed/tilemaker
- Tippecanoe: https://github.com/mapbox/tippecanoe
- Osmium Tool: https://osmcode.org/osmium-tool/
- ogr2ogr: https://gdal.org/en/stable/programs/ogr2ogr.html
- Planetiler: Generate vectortiles from OSM files (.osm.pbf), https://github.com/onthegomap/planetiler

### Download OSM data from

- Geofabrik: Open global geographic data. Site:https://download.geofabrik.de/index.html
- NOAA: Global weather data. https://www.ncei.noaa.gov/data/sea-surface-temperature-optimum-interpolation/v2.1/access/avhrr/202509/

### Other tools

- MapLibre GL: An open source alternative to Mapbox GL JS. They are like leaflet, but more performant because they use web GL.
- Valhalla (preferred over OSRM): Open source routing engine, takes in osm.pbf files and uses it to compute routing using shortest path algorithm. https://github.com/valhalla/valhalla, https://github.com/valhalla/valhalla/blob/master/docker/README.md.
- OSRM: Like valhalla, also open source, but seems less accurate. https://project-osrm.org/
- Geojson.io: For testing geojson on the web. https://geojson.io
- Turf: Geo data manipulation library. [Turf.js](https://turfjs.org/), [turfpy](https://turfpy.readthedocs.io/en/latest/)
- MapTiler: Raster tiles dataset. Raster tiles are the individual images that make up the map: https://www.maptiler.com/on-prem-datasets/dataset/hillshade/#0.21/0/0
- Open Trip Planner: For itenerary planning as in Digitransit. https://docs.opentripplanner.org/en/latest/
