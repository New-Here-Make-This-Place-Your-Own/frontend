import { Tabs } from 'expo-router';
import { Image } from 'expo-image';
import { entry } from '@/theme/entry';
import { mainAssets } from '@/theme/main-assets';

export default function MainTabs() {
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: entry.colors.rust, tabBarInactiveTintColor: '#6b625b', tabBarStyle: { backgroundColor: '#fdfbf7', borderTopColor: '#f3e6dc' }, tabBarLabelStyle: { fontFamily: entry.fonts.semibold, fontSize: 10 }, sceneStyle: { backgroundColor: '#fdfbf7' } }}>
    <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <Image source={mainAssets.imgContainer7} tintColor={typeof color === 'string' ? color : entry.colors.rust} style={{ width: 21, height: 21 }} contentFit="contain" /> }} />
    <Tabs.Screen name="map" options={{ title: 'Map', tabBarIcon: ({ color }) => <Image source={mainAssets.imgContainer8} tintColor={typeof color === 'string' ? color : entry.colors.rust} style={{ width: 21, height: 21 }} contentFit="contain" /> }} />
    <Tabs.Screen name="library" options={{ title: 'Memories', tabBarIcon: ({ color }) => <Image source={mainAssets.imgContainer9} tintColor={typeof color === 'string' ? color : entry.colors.rust} style={{ width: 21, height: 21 }} contentFit="contain" /> }} />
    <Tabs.Screen name="profile" options={{ title: 'You', tabBarIcon: ({ color }) => <Image source={mainAssets.imgContainer10} tintColor={typeof color === 'string' ? color : entry.colors.rust} style={{ width: 21, height: 21 }} contentFit="contain" /> }} />
    <Tabs.Screen name="explore" options={{ href: null, title: 'Past quests' }} />
  </Tabs>;
}

