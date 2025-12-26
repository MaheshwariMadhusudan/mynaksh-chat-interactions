module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // Reanimated plugin must stay last to ensure correct transforms.
  plugins: ['react-native-reanimated/plugin'],
};
