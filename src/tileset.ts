import * as path from "path";
import Pbf from "pbf";
import * as sqlite3 from "node:sqlite";
import pako, { type Data } from "pako";
import { readTile } from "./vectorTile.js";
import { writeFileSync } from "fs";

interface DbOut {
  zoom_level: number;
  tile_column: number;
  tile_row: number;
  tile_data: Uint8Array;
}

const dbPath = path.join(process.cwd(), "input_mbtiles", "sst_1_.mbtiles");
const db = new sqlite3.DatabaseSync(dbPath);
// const db = new sqlite3.DatabaseSync(":memory:");
console.log({ dbPath });

const sql = "SELECT * FROM tiles";
const out = db.prepare(sql).all() as unknown as DbOut[];
console.log({ o: out[0] });
db.close();

try {
  if (!out[0]) throw "out[0] is undefined";
  const result = pako.inflate(out[0].tile_data);
  const tile = readTile(new Pbf(result));
  writeFileSync("out.json", JSON.stringify(tile, null, 2));
} catch (err) {
  console.log(err);
}
