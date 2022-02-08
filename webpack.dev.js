/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

const merge = require("webpack-merge");
const common = require("./webpack.common.js");
const ExtensionReloader = require('webpack-extension-reloader');

module.exports = merge(common, {
  mode: "development",
  devtool: "inline-source-map",
  watch: true,
  watchOptions: {
    ignored: [new RegExp("node_modules")],
  },
  plugins: [new ExtensionReloader({
    port: 9090,
    reloadPage: true,
    entries: {
      popup: "popup", background: "eventPage", contentScript: "contentScript"
    }
  }),]

});
