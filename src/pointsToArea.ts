import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
import type NetCDF from "netcdf4";
import { concave, convex, featureCollection, point } from "@turf/turf";
import type { Feature, GeoJsonProperties, Point } from "geojson";
import { closeSync, createWriteStream, open, openSync, writeSync } from "node:fs";
const netcdf = require("netcdf4") as typeof NetCDF;

const points_output = openSync("points.geojson", "w");
const convex_output = openSync("convex.geojson", "w");
const concave_output = openSync("concave.geojson", "w");

const file = new netcdf.File("oisst-avhrr-v02r01.20250920_preliminary.nc", "r");
const sst = file.root.variables["sst"];
const ice = file.root.variables["ice"];
const lon = file.root.variables["lon"];
const lat = file.root.variables["lat"];
const time = file.root.variables["time"];

const sstAttribs = sst?.attributes;
const sstFillValue = sst?.fillvalue;
const iceFillValue = ice?.fillvalue;
const lonFillValue = lon?.fillvalue;
const latFillValue = lat?.fillvalue;

console.log({ dims: sst?.dimensions[2]?.length });
const sstScaleFactor = +(sst?.attributes.scale_factor?.value as number).toFixed(
  2,
);
console.log({ sstScaleFactor });
// console.dir({lat: file.root.variables.lat}, {depth: 8})
function run() {
  const points: Feature<Point, GeoJsonProperties>[] = [];
  for (
    let latIndex = 0;
    latIndex < (sst?.dimensions[2]?.length || 0);
    latIndex++
  ) {
    for (
      let lonIndex = 0;
      lonIndex < (sst?.dimensions[3]?.length || 0);
      lonIndex++
    ) {
      const value = sst?.read(0, 0, latIndex, lonIndex);
      const _lat = lat?.read(latIndex) as number | undefined;
      const _lon = lon?.read(lonIndex) as number | undefined;
      // console.log({ value, lat: _lat, lon: _lon });
      if (
        value === -162 &&
        value !== sst?.fillvalue &&
        typeof _lat !== "undefined" &&
        typeof _lon !== "undefined"
      ) {
        points.push(point([_lon, _lat], { value: value * sstScaleFactor }));
      }
    }
    if (latIndex >= 100) break;
  }
  return featureCollection(points);
}
const features = run();
// console.dir({ features: run() }, { depth: 8 });
writeSync(points_output, JSON.stringify(features));
writeSync(convex_output, JSON.stringify(convex(features)));
writeSync(concave_output, JSON.stringify(concave(features)));
closeSync(points_output)
closeSync(convex_output)
// sst?.readSlice(0, 1, 0, 1, 0, 1, 0, 2);
