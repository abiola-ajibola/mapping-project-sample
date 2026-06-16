import webpack from "webpack";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const config: webpack.Configuration = {
  mode: "development",
  entry: {
    main: "./src/main.ts",
    tileset: "./src/tileset.ts",
    pointsToArea: "./src/pointsToArea.ts",
  }, // Adjust the entry point as needed
  target: "node",
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        test: /\.node$/,
        loader: "node-loader",
      },
    ],
  },
  resolve: {
    extensions: [".ts", ".js"],
  },
  output: {
    // filename: "bundle.js",
    path: resolve(__dirname, "dist"),
  },
};

export default config;
