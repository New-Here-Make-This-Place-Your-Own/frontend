import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const native = Platform.OS === 'ios' || Platform.OS === 'android';
export const tap = () => { if (native) void Haptics.selectionAsync().catch(() => {}); };
export const thud = () => { if (native) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); };
export const celebrate = () => { if (native) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
