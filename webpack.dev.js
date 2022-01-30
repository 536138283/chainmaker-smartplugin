const merge = require("webpack-merge");
const common = require("./webpack.common.js");
const ExtensionReloader = require('webpack-extension-reloader');

module.exports = merge(common, {
  mode: "development",
  devtool: "inline-source-map",
  plugins: [new ExtensionReloader({
    port: 9090,
    reloadPage: true,
    entries: {
      popup: "popup", background: "eventPage", contentScript: "contentScript"
    }
  }),]

});
