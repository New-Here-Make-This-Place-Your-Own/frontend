import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/** Small on-device preferences (not secrets); SecureStore on native, localStorage on web. */
export async function getPreference(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}
export async function setPreference(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') { if (typeof localStorage !== 'undefined') localStorage.setItem(key, value); return; }
  await SecureStore.setItemAsync(key, value);
}
