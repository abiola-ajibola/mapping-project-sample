# mapping-project-sample

# Installation

To install, first set the environment variable `NETCDF_DIR`; this is the directory where netcdf was installed in your device. The include folder must be located in this directory.

Then run `npm install`
### Generating tilesets
see: https://github.com/felt/tippecanoe/blob/main/README.md

### Generate vectorTile.js
    npm run pbf vectortile.proto > vectorTile.js
Then convert vectorTile.js to typescript and move it to the src folder

