import express from "express";
import cors from "cors";
import MBTiles from "@mapbox/mbtiles";

const app = express();
app.use(cors());

const port = 4040;
const mbtilesLocation = "points.mbtiles";

new MBTiles(mbtilesLocation, function (err: any, mbtiles: any) {
  if (err) throw err;
  app.get("/:z/:x/:y.*extension", function (req, res) {
    // var extension = req.param(0);
    const extension = req.params.extension[0];
    switch (extension) {
      case "pbf": {
        mbtiles.getTile(
          req.params.z,
          req.params.x,
          req.params.y,
          function (err: any, tile: any, headers: any) {
            if (err) {
              res.status(404).send("Tile rendering error: " + err + "\n");
              console.log(
                `not found: ${req.params.z}/${req.params.x}/${req.params.y}`,
              );
            } else {
              // res.header("Content-Type", "image/png");
              res.header("Content-Type", "application/x-protobuf");
              console.log({ tile });
              res.send(tile);
            }
          },
        );
        break;
      }
      // case "grid.json": {
      //   mbtiles.getGrid(
      //     req.param("z"),
      //     req.param("x"),
      //     req.param("y"),
      //     function (err, grid, headers) {
      //       if (err) {
      //         res.status(404).send("Grid rendering error: " + err + "\n");
      //       } else {
      //         res.header("Content-Type", "text/json");
      //         res.send(grid);
      //       }
      //     },
      //   );
      //   break;
      // }
    }
  });
});

// actually create the server
app.listen(port, () => {
  console.log("listening on port:%d", port);
});
