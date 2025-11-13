const webpack = require('webpack');

module.exports = {
  plugins: [
    new webpack.DefinePlugin({
      global: 'globalThis',
    }),
    new webpack.ProvidePlugin({
      global: 'globalThis',
      process: 'process/browser',
    }),
  ],
  resolve: {
    fallback: {
      "process": require.resolve("process/browser"),
      "buffer": require.resolve("buffer"),
      "util": require.resolve("util"),
      "stream": require.resolve("stream-browserify"),
      "assert": require.resolve("assert"),
      "crypto": require.resolve("crypto-browserify"),
      "vm": require.resolve("vm-browserify"),
      "fs": false,
      "net": false,
      "tls": false
    }
  }
};
