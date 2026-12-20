/* global jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Reanimated demande un module natif. Dans les tests, les animations vont droit à leur valeur finale.
jest.mock('react-native-worklets', () => ({ scheduleOnRN: (fn, ...args) => fn(...args) }));
jest.mock('react-native-reanimated', () => {
  const { useState } = require('react');
  const { View, ScrollView } = require('react-native');
  const shared = (initial) => {
    let value = initial;
    return { get: () => value, set: (next) => (value = next) };
  };
  return {
    __esModule: true,
    default: { View, ScrollView, createAnimatedComponent: (component) => component },
    useSharedValue: (initial) => useState(() => shared(initial))[0],
    useAnimatedStyle: (style) => style(),
    withTiming: (value) => value,
    withRepeat: (value) => value,
  };
});
