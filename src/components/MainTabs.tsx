import { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Compass, Images, Map, UserRound } from 'lucide-react-native';
import { fonts, palette } from '@/theme/pop';

const icon = (Icon: typeof Compass) => function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
  return <Icon color={typeof color === 'string' ? color : palette.coral600} size={23} strokeWidth={focused ? 2.6 : 2} />;
};

export default function MainTabs() {
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: palette.coral600,
    tabBarInactiveTintColor: palette.inkMuted,
    tabBarStyle: { backgroundColor: palette.white, borderTopColor: palette.line, height: 64, paddingTop: 6 },
    tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
    sceneStyle: { backgroundColor: palette.paper },
  }}>
    <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon(Compass) }} />
    <Tabs.Screen name="map" options={{ title: 'Map', tabBarIcon: icon(Map) }} />
    <Tabs.Screen name="library" options={{ title: 'Memories', tabBarIcon: icon(Images) }} />
    <Tabs.Screen name="profile" options={{ title: 'You', tabBarIcon: icon(UserRound) }} />
    <Tabs.Screen name="explore" options={{ href: null, title: 'Past quests' }} />
  </Tabs>;
}
