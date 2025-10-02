import { createRequire } from "module";
// import netcdf from "netcdf4";

console.log({ url: import.meta.url });
const require = createRequire(import.meta.url);
function reRequire(url) {
  console.log({ url2: url });
  return require(url);
}
const netcdf = reRequire("netcdf4");

console.dir({ netcdf });
