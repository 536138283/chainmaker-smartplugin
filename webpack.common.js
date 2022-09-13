/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

const path = require("path");
const webpack = require("webpack");
const CopyPlugin = require("copy-webpack-plugin");
module.exports = (env = {}) => ({
  entry: {
    popup: path.join(__dirname, "src/popup/index.tsx"),
    eventPage: path.join(__dirname, "src/event-page.ts"),
    contentScript: path.join(__dirname, "src/content-script.ts"),
    sdk: path.join(__dirname, "src/sdk.ts"),
  }, output: {
    path: path.join(__dirname, "dist/js"), filename: "[name].js"
  }, module: {
    rules: [{
      exclude: /node_modules/, test: /\.tsx?$/, use: "ts-loader"
    }, {
      exclude: /node_modules/, test: /\.less$/, use: [{
        loader: "style-loader", // Creates style nodes from JS strings
        options: {
          insertAt: 'bottom'
        },
      }, {
        loader: "css-loader" // Translates CSS into CommonJS
      }, {
        loader: "less-loader" // Compiles Less to CSS
      }]
    }]
  }, resolve: {
    extensions: [".ts", ".tsx", ".js"]
  }, plugins: [new CopyPlugin({
    patterns: [{from: "node_modules/tea-component/dist/tea.css", to: "../css"}, {
      from: "src/img", to: "../img"
    }, {from: "src/popup.html", to: "../"}, {from: "src/options.html", to: "../"}, {
      from: "src/options-container.html",
      to: "../"
    }],
  }), new webpack.DefinePlugin({
    CHAIN_MAKER: JSON.stringify(require('./package.json').chainMaker),
    PROD: env.prod
  })],
});
