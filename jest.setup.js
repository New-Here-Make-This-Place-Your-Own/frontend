const { jest: jestMock } = require('@jest/globals');
// Expo 57 installs a lazy native fetch getter; unit tests provide their own responses.
Object.defineProperty(globalThis, 'fetch', { configurable: true, writable: true, value: jestMock.fn() });
// Reanimated and worklets need native modules; use the library's own mocks in unit tests.
jestMock.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jestMock.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jestMock.mock('expo-haptics', () => ({ impactAsync: jestMock.fn(), notificationAsync: jestMock.fn(), selectionAsync: jestMock.fn(), ImpactFeedbackStyle: {}, NotificationFeedbackType: {} }));
// lucide ships ESM only; render icons as plain host elements named after the icon.
jestMock.mock('lucide-react-native', () => new Proxy({ __esModule: true }, { get: (target, name) => (name in target ? target[name] : String(name)) }));
