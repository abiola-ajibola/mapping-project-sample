import { Buffer } from "buffer";
import { open } from "fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
import type NetCDF from "netcdf4";
const netcdf = require("netcdf4") as typeof NetCDF;

const file = new netcdf.File("oisst-avhrr-v02r01.20250920_preliminary.nc", "r");
const sst = file.root.variables["sst"];
const ice = file.root.variables["ice"];
const lon = file.root.variables["lon"];
const lat = file.root.variables["lat"];
const sstAttribs = sst?.attributes;

const slice = sst?.readSlice(0, 1, 0, 1, 74, 3, 0, 1);
console.log({ slice, sstDims: sst?.dimensions, iceDims: ice?.dimensions });
// readSlice(dim1_start,dim1_steps, dim2_start, dim2_steps, dim3_start, dim3_steps, ...)
const factor = parseFloat(
  (sstAttribs?.scale_factor?.value as Number).toFixed(2),
);
const fillValue = sst?.fillvalue || 0 * factor;

interface PointFeature {
  type: "Feature";
  properties: Record<string, any>;
  geometry: {
    coordinates: [number, number];
    type: "Point";
  };
}

interface FeatureCollection {
  type: "FeatureCollection";
  features: PointFeature[];
}
const sstCollection: FeatureCollection = {
  type: "FeatureCollection",
  features: [],
};
const iceCollection: FeatureCollection = {
  type: "FeatureCollection",
  features: [],
};
throw new Error("done");
const rootString = JSON.stringify(sstCollection);
const buffer = Buffer.from(rootString);
const start = buffer.indexOf("[") + 1;
const sstFh = await open("sstTippecanoe_5_in.geojson", "a+");
const iceFh = await open("iceTippecanoe_5_in.geojson", "a+");

await sstFh.write(buffer.subarray(0, start));
await iceFh.write(buffer.subarray(0, start));

console.log({ fillValue });

const loopSteps = 1;

for (
  let latIndex = 0;
  latIndex < (sst?.dimensions[2]?.length || 0) / 2;
  latIndex += loopSteps
) {
  // for (let latIndex = 0; latIndex < 20; latIndex += 4) {
  // Dimension 2 is lat
  for (
    let lonIndex = 0;
    lonIndex < (sst?.dimensions[3]?.length || 0) / 2;
    lonIndex += loopSteps
  ) {
    // for (let lonIndex = 0; lonIndex < 20; lonIndex += 4) {
    // Dimension 3 is lon
    // read(dimension1, dimension2,dimension3,...)
    const longitude = lon?.read(lonIndex) as number;
    const latitude = lat?.read(latIndex) as number;
    const sstValue = sst?.read(0, 0, latIndex, lonIndex) || 0 * factor;
    const iceValue = ice?.read(0, 0, latIndex, lonIndex) || 0 * factor;

    let sstRes: Promise<{
      bytesWritten: number;
      buffer: Buffer<ArrayBuffer>;
    } | null> = Promise.resolve(null);
    let iceRes: Promise<{
      bytesWritten: number;
      buffer: Buffer<ArrayBuffer>;
    } | null> = Promise.resolve(null);

    if (
      sstValue !== fillValue &&
      typeof longitude !== "undefined" &&
      typeof latitude !== "undefined"
    ) {
      const sstPoint: PointFeature = {
        type: "Feature",
        properties: { value: sstValue },
        geometry: {
          // see https://datatracker.ietf.org/doc/html/rfc7946#section-3.1.1 for why coordintes is ordered as it is
          coordinates: [longitude!, latitude!],
          type: "Point",
        },
      };
      const sstStr =
        JSON.stringify(sstPoint) +
        ((sst?.dimensions[2]?.length || 0) - latIndex <= loopSteps &&
        (sst?.dimensions[3]?.length || 0) - lonIndex <= loopSteps
          ? ""
          : ",");
      const sstBuffer = Buffer.from(sstStr);
      sstRes = sstFh.write(sstBuffer, 0, sstBuffer.byteLength);
    }
    if (iceValue !== fillValue) {
      const icePoint: PointFeature = {
        type: "Feature",
        properties: {
          value: ice?.read(0, 0, latIndex, lonIndex) || 0 * factor,
        },
        geometry: {
          coordinates: [longitude, latitude],
          type: "Point",
        },
      };

      const iceStr =
        JSON.stringify(icePoint) +
        ((sst?.dimensions[2]?.length || 0) - latIndex < loopSteps &&
        (sst?.dimensions[3]?.length || 0) - lonIndex < loopSteps
          ? ""
          : ",");
      const iceBuffer = Buffer.from(iceStr);
      iceRes = iceFh.write(iceBuffer, 0, iceBuffer.byteLength);
    }
    await sstRes;
    await iceRes;
  }
}

await sstFh.write(buffer.subarray(start));
await iceFh.write(buffer.subarray(start));

sstFh.close();
iceFh.close();

// TODO
// 1. Research how the data is accessed from the variables ✔️
// 2. Try to generate geoJSON using the data ✔️
// 3,. Convert into a vector tile server.
// see: https://stackoverflow.com/questions/57521963/how-to-replicate-gzipstream-write-in-javascript
// see slso: https://gis.stackexchange.com/questions/433341/read-places-information-from-a-vector-tile-mbtiles
