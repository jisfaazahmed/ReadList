/* eslint-env jest */

jest.mock('@react-native-async-storage/async-storage', () => {
  const storage = new Map();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async key =>
        storage.has(key) ? storage.get(key) : null,
      ),
      setItem: jest.fn(async (key, value) => {
        storage.set(key, value);
      }),
      removeItem: jest.fn(async key => {
        storage.delete(key);
      }),
      clear: jest.fn(async () => {
        storage.clear();
      }),
      getAllKeys: jest.fn(async () => Array.from(storage.keys())),
    },
  };
});

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn().mockResolvedValue(true),
  getGenericPassword: jest.fn().mockResolvedValue(false),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));

jest.mock('react-native-vector-icons/Feather', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockFeather(props) {
    return React.createElement(Text, props, props.name);
  };
});

jest.mock('react-native-screens', () => {
  const React = require('react');
  const { View } = require('react-native');
  const PassThrough = ({ children, ...props }) =>
    React.createElement(View, props, children);
  return {
    enableScreens: jest.fn(),
    enableFreeze: jest.fn(),
    screensEnabled: jest.fn(() => true),
    freezeEnabled: jest.fn(() => false),
    isSearchBarAvailableForCurrentPlatform: false,
    executeNativeBackPress: jest.fn(),
    compatibilityFlags: {
      isNewBackTitleImplementation: true,
      usesFormSheetPresentation: false,
    },
    featureFlags: {
      experiment: {},
    },
    ScreenContext: React.createContext(null),
    Screen: PassThrough,
    InnerScreen: PassThrough,
    ScreenContainer: PassThrough,
    ScreenStack: PassThrough,
    ScreenStackItem: PassThrough,
    ScreenStackHeaderConfig: PassThrough,
    ScreenStackHeaderSubview: PassThrough,
    ScreenStackHeaderLeftView: PassThrough,
    ScreenStackHeaderCenterView: PassThrough,
    ScreenStackHeaderRightView: PassThrough,
    ScreenStackHeaderBackButtonImage: PassThrough,
    ScreenStackHeaderSearchBarView: PassThrough,
    SearchBar: PassThrough,
    FullWindowOverlay: PassThrough,
    ScreenFooter: PassThrough,
    ScreenContentWrapper: PassThrough,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  const SafeAreaInsetsContext = React.createContext(inset);
  const SafeAreaFrameContext = React.createContext(frame);
  return {
    SafeAreaInsetsContext,
    SafeAreaFrameContext,
    SafeAreaProvider: ({ children }) =>
      React.createElement(
        SafeAreaFrameContext.Provider,
        { value: frame },
        React.createElement(
          SafeAreaInsetsContext.Provider,
          { value: inset },
          children,
        ),
      ),
    SafeAreaView: ({ children, ...props }) =>
      React.createElement('View', props, children),
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: {
      frame,
      insets: inset,
    },
  };
});
