import { DefaultTheme, ThemeProvider } from 'expo-router';
import AppTabs from '@/components/app-tabs';
import { ProfileGate } from '@/components/ProfileGate';
export default function TabLayout() { return <ProfileGate><ThemeProvider value={DefaultTheme}><AppTabs /></ThemeProvider></ProfileGate>; }
