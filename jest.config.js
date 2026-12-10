module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-native-vector-icons|react-native-keychain|react-native-screens|react-native-safe-area-context|@react-native-async-storage|@reduxjs/toolkit|react-redux|immer)/)',
  ],
};
