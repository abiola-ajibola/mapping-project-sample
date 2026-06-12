import { createRequire } from "node:module";
import { createWriteStream } from "fs";
import { pipeline } from "node:stream/promises";
import type NetCDF from "netcdf4";

const require = createRequire(import.meta.url);
const netcdf = require("netcdf4") as typeof NetCDF;

const file = new netcdf.File("oisst-avhrr-v02r01.20250920_preliminary.nc", "r");
const ice_output = createWriteStream("ice_output.geojson");
const sst_output = createWriteStream("sst_output.geojson");
const sst = file.root.variables["sst"];
const ice = file.root.variables["ice"];
const lon = file.root.variables["lon"];
const lat = file.root.variables["lat"];
const sstAttribs = sst?.attributes;

const factor = parseFloat(
  (sstAttribs?.scale_factor?.value as number).toFixed(2),
);
const fillValue = sst?.fillvalue || 0 * factor;

console.log({ sstDims: sst?.dimensions, iceDims: ice?.dimensions });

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

const rootString = JSON.stringify(sstCollection);
const buffer = Buffer.from(rootString);
const start = buffer.indexOf("[") + 1;

ice_output.write(buffer.subarray(0, start));
// sst_output.write(buffer.subarray(0, start));

ice_output.on("open", (fd) => {
  console.log(`Stream opened:: ${fd}`);
});

ice_output.on("ready", () => {
  console.log("stream ready");
});

ice_output.on("error", (e) => {
  console.error("Output error", e);
});

ice_output.on("finish", () => {
  console.log("Out finished");
});

const latArray = Array.from(
  { length: sst?.dimensions[2]?.length || 0 },
  (array, index) => index,
);
const lonArray = Array.from(
  { length: sst?.dimensions[3]?.length || 0 },
  (array, index) => index,
);

async function* readCdfData() {
  for await (let latIndex of latArray) {
    for await (let lonIndex of lonArray) {
      process.stdout.write(
        `\rDone: ${Math.round(((latIndex * lonIndex) / (latArray.length * lonArray.length)) * 100)}%`,
      );
      const longitude = lon?.read(lonIndex) as number | undefined;
      const latitude = lat?.read(latIndex) as number | undefined;
      const sstValue = sst?.read(0, 0, latIndex, lonIndex) || 0 * factor;
      const iceValue = ice?.read(0, 0, latIndex, lonIndex) || 0 * factor;
      let sstBuffer: Buffer<ArrayBuffer> = Buffer.from("");
      let iceBuffer: Buffer<ArrayBuffer> = Buffer.from("");
      if (
        sstValue !== fillValue &&
        typeof latitude !== "undefined" &&
        typeof longitude !== "undefined"
      ) {
        const sstPoint: PointFeature = {
          type: "Feature",
          properties: { value: sstValue },
          geometry: {
            // see https://datatracker.ietf.org/doc/html/rfc7946#section-3.1.1 for why coordintes is ordered as it is
            coordinates: [longitude, latitude],
            type: "Point",
          },
        };
        const sstStr =
          JSON.stringify(sstPoint) +
          ((sst?.dimensions[2]?.length || 0) - latIndex <= 1 &&
          (sst?.dimensions[3]?.length || 0) - lonIndex <= 1
            ? ""
            : ",");
        sstBuffer = Buffer.from(sstStr);
        //   sstRes = sstFh.write(sstBuffer, 0, sstBuffer.byteLength);
      }
      if (
        iceValue !== fillValue &&
        typeof latitude !== "undefined" &&
        typeof longitude !== "undefined"
      ) {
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
          ((sst?.dimensions[2]?.length || 0) - latIndex < 1 &&
          (sst?.dimensions[3]?.length || 0) - lonIndex < 1
            ? ""
            : ",");
        iceBuffer = Buffer.from(iceStr);
        //   iceRes = iceFh.write(iceBuffer, 0, iceBuffer.byteLength);
      }
      yield { sstBuffer, iceBuffer };
    }
  }
}

const iterator = readCdfData();

try {
  await Promise.all([
    pipeline(
      iterator,
      async function* (source) {
        for await (let data of source) {
          yield data.iceBuffer;
        }
      },
      ice_output,
    ),
    pipeline(
      iterator,
      async function* (source) {
        for await (let data of source) {
          yield data.sstBuffer;
        }
      },
      sst_output,
    ),
  ]);
} catch (error) {
  console.error({ error });
}
