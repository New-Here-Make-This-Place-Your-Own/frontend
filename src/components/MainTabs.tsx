import { Pressable, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { BookOpen, Camera, Map, Sun, UserRound, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Squish } from './FieldUI';
import { thud } from '@/lib/haptics';
import { motion, palette } from '@/theme/pop';

const TABS: Record<string, { label: string; Icon: LucideIcon }> = {
  index: { label: 'Today', Icon: Sun },
  map: { label: 'Map', Icon: Map },
  library: { label: 'Journal', Icon: BookOpen },
  profile: { label: 'You', Icon: UserRound },
};

type BarProps = { state: { index: number; routes: { key: string; name: string }[] }; navigation: { navigate: (name: string, params?: Record<string, string>) => void; emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean } } };

function TabItem({ name, focused, onPress }: { name: string; focused: boolean; onPress: () => void }) {
  const { label, Icon } = TABS[name];
  const dot = useAnimatedStyle(() => ({ opacity: withSpring(focused ? 1 : 0, motion.press), transform: [{ scale: withSpring(focused ? 1 : 0.2, motion.press) }] }), [focused]);
  return <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: focused }} onPress={onPress} style={styles.item} hitSlop={6}>
    <Icon size={24} color={focused ? palette.ink : '#8E8AA3'} strokeWidth={focused ? 2.5 : 2} />
    <Animated.View style={[styles.dot, dot]} />
  </Pressable>;
}

/** The floating tab bar with a raised capture button in the middle. */
function GlowTabBar({ state, navigation }: BarProps) {
  const insets = useSafeAreaInsets();
  const visible = state.routes.filter(r => r.name in TABS);
  const render = (name: string) => {
    const route = visible.find(r => r.name === name);
    if (!route) return null;
    const focused = state.routes[state.index]?.key === route.key;
    return <TabItem key={route.key} name={name} focused={focused} onPress={() => {
      const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
    }} />;
  };
  return <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 14) }]}>
    <View style={styles.bar}>
      {render('index')}{render('map')}
      <Squish label="Capture a find" onPress={() => { thud(); navigation.navigate('index', { capture: String(Date.now()) }); }} style={styles.fab}>
        <Camera size={26} color={palette.white} strokeWidth={2.2} />
      </Squish>
      {render('library')}{render('profile')}
    </View>
  </View>;
}

export default function MainTabs() {
  return <Tabs tabBar={props => <GlowTabBar {...(props as unknown as BarProps)} />} screenOptions={{
    headerShown: false,
    sceneStyle: { backgroundColor: palette.paper },
    animation: 'shift',
  }}>
    <Tabs.Screen name="index" options={{ title: 'Today' }} />
    <Tabs.Screen name="map" options={{ title: 'Map' }} />
    <Tabs.Screen name="library" options={{ title: 'Journal' }} />
    <Tabs.Screen name="profile" options={{ title: 'You' }} />
    <Tabs.Screen name="explore" options={{ href: null, title: 'Past quests' }} />
  </Tabs>;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  bar: {
    width: '100%', maxWidth: 520, height: 72, borderRadius: 36, backgroundColor: palette.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 10,
    shadowColor: palette.ink, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.1, shadowRadius: 26, elevation: 10,
  },
  item: { width: 52, height: 56, alignItems: 'center', justifyContent: 'center', gap: 5 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: palette.violet },
  fab: {
    width: 58, height: 58, borderRadius: 29, backgroundColor: palette.ink, alignItems: 'center', justifyContent: 'center',
    shadowColor: palette.violet, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
  },
});
