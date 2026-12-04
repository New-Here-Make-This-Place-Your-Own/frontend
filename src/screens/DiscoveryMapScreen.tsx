import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { Palette } from 'lucide-react-native';
import { FieldNotice, Squish } from '@/components/FieldUI';
import { FogMap, FogPoint } from '@/components/FogMap';
import { FilterChips, GlowBlob, TwoTone } from '@/components/Glow';
import { Atlas } from '@/components/Atlas';
import { MapThemeSheet } from '@/components/MapThemeSheet';
import { PremiumSheet } from '@/components/PremiumSheet';
import { CategorySticker } from '@/components/Stickers';
import { useExplorer } from '@/hooks/use-explorer';
import { useEntitlements } from '@/providers/entitlements-provider';
import { categoryOf, fonts, glow, palette, radii, type } from '@/theme/pop';

type Filter = 'all' | 'mine' | 'ghost';
const FILTERS = [['all', 'Everything'], ['mine', 'My finds'], ['ghost', 'Ghost Notes']] as const;
const TAB_BAR = 110;

export function DiscoveryMapScreen() {
  const explorer = useExplorer({ withGhosts: true });
  const { mapTheme, chooseMapTheme, premium } = useEntitlements();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [themes, setThemes] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const mine = new Set(explorer.memories.map(m => m.id));
  const points: FogPoint[] = [
    ...(filter !== 'ghost' ? explorer.memories.map(m => ({ id: m.id, latitude: m.latitude, longitude: m.longitude, kind: 'memory' as const, category: m.category })) : []),
    ...(filter !== 'mine' ? explorer.ghosts.filter(g => !mine.has(g.id)).map(g => ({ id: g.id, latitude: g.latitude, longitude: g.longitude, kind: 'ghost' as const })) : []),
  ].filter(p => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
  const memory = explorer.memories.find(m => m.id === selected);
  const ghost = explorer.ghosts.find(g => g.id === selected);
  const cityName = explorer.city?.name || 'Your city';
  const dark = ['night', 'neon', 'blueprint'].includes(mapTheme.id);
  const top = insets.top + 12;

  return <View style={[styles.screen, { backgroundColor: mapTheme.fog }]}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <PremiumSheet visible={paywall} onClose={() => setPaywall(false)} />
    <MapThemeSheet visible={themes} current={mapTheme} premium={premium} onClose={() => setThemes(false)}
      onPick={theme => chooseMapTheme(theme)} onLocked={() => { setThemes(false); setPaywall(true); }} />

    {explorer.centre
      ? <FogMap fullBleed centre={explorer.centre} points={points} theme={mapTheme} height={height} selected={selected} onSelect={setSelected} controlsTop={top + 112} creditBottom={TAB_BAR + insets.bottom * 0.5} />
      : !explorer.loading && <View style={styles.empty}>
          <GlowBlob color="#B9A8FF" size={260} style={{ alignSelf: 'center', top: height * 0.18 }} />
          <Atlas size={170} />
          <TwoTone lead="Your map is" strong="still all mist" size={24} style={{ textAlign: 'center' }} />
          <Text style={[type.body, { textAlign: 'center' }]}>Finish a quest and the first patch of {explorer.city?.name || 'your city'} will clear.</Text>
        </View>}

    <View style={[styles.topBar, { top }]} pointerEvents="box-none">
      <View style={styles.cityPill}>
        <Text accessibilityRole="header" style={styles.city} numberOfLines={1}>{cityName}</Text>
        <View style={styles.percent}><Text style={[type.label, { color: palette.violet700, fontSize: 13 }]}>{explorer.percent}% cleared</Text></View>
      </View>
      <Squish label="Map themes" onPress={() => setThemes(true)} style={styles.themeButton}><Palette size={22} color={palette.white} /></Squish>
    </View>
    <View style={[styles.filters, { top: top + 66 }]}>
      <FilterChips options={FILTERS} value={filter} onChange={value => { setFilter(value); setSelected(null); }} />
    </View>
    {!!explorer.error && <View style={[styles.error, { top: top + 120 }]}><FieldNotice error={explorer.error} retry={() => void explorer.reload()} /></View>}

    {(memory || ghost) && <Animated.View key={selected} entering={FadeInDown.springify().damping(16)} exiting={FadeOutDown} style={[styles.detail, { bottom: TAB_BAR + insets.bottom * 0.5 + 8 }]}>
      <CategorySticker category={memory?.category} ghost={!memory} size={56} style={{ borderRadius: 18 }} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[type.label, { color: memory ? categoryOf(memory.category).ink : palette.violet700 }]}>
          {memory ? `Your find, ${new Date(memory.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}` : 'Ghost Note from a stranger'}
        </Text>
        <Text style={[type.body, { color: palette.ink, fontFamily: fonts.bold }]} numberOfLines={3}>{(memory ?? ghost)!.caption || memory?.prompt || 'A moment someone saved here.'}</Text>
      </View>
    </Animated.View>}
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  topBar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', gap: 10, alignItems: 'center' },
  cityPill: { flex: 1, height: 54, borderRadius: radii.pill, backgroundColor: palette.white, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 20, paddingRight: 8, ...glow(palette.ink, 0.1) },
  city: { flex: 1, fontFamily: fonts.heavy, fontSize: 17, color: palette.ink },
  percent: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: palette.violetSoft },
  themeButton: { width: 54, height: 54, borderRadius: 27, backgroundColor: palette.ink, alignItems: 'center', justifyContent: 'center', ...glow(palette.ink, 0.2) },
  filters: { position: 'absolute', left: 16, right: 16 },
  error: { position: 'absolute', left: 16, right: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  detail: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: radii.lg, backgroundColor: palette.white, ...glow(palette.ink, 0.12) },
});
