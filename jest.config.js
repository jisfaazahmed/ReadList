module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|expo|@expo|expo-secure-store|expo-modules-core|expo-font|expo-asset|expo-constants|expo-status-bar|react-native-screens|react-native-safe-area-context|@react-native-async-storage|@reduxjs/toolkit|react-redux|immer)/)',
  ],
};
