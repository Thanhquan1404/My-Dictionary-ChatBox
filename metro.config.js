// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Thêm .txt vào danh sách assetExts
config.resolver.assetExts.push('txt');

module.exports = config;