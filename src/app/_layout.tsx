import { ProfileProvider } from '@/providers/profile-provider';
import { EntitlementsProvider } from '@/providers/entitlements-provider';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { AuthProvider } from '../providers/auth-provider';
import { palette } from '@/theme/pop';
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
  });
  useEffect(() => { if (loaded || error) void SplashScreen.hideAsync(); }, [loaded, error]);
  if (!loaded && !error) return null;
  return <AuthProvider><ProfileProvider><EntitlementsProvider>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.paper }, animation: 'fade_from_bottom' }} />
  </EntitlementsProvider></ProfileProvider></AuthProvider>;
}
