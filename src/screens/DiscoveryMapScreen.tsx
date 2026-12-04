import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Lock } from 'lucide-react-native';
import { FieldPage, FieldNotice, Squish } from '@/components/FieldUI';
import { FogMap, FogPoint } from '@/components/FogMap';
import { PremiumSheet } from '@/components/PremiumSheet';
import { CategorySticker } from '@/components/Stickers';
import { useExplorer } from '@/hooks/use-explorer';
import { useEntitlements } from '@/providers/entitlements-provider';
import { mapThemes } from '@/theme/map-themes';
import { categoryOf, palette, radii, type } from '@/theme/pop';

export function DiscoveryMapScreen() {
  const explorer = useExplorer({ withGhosts: true });
  const { mapTheme, chooseMapTheme, premium } = useEntitlements();
  const [selected, setSelected] = useState<string | null>(null);
  const [paywall, setPaywall] = useState(false);
  const mine = new Set(explorer.memories.map(m => m.id));
  const points: FogPoint[] = [
    ...explorer.memories.map(m => ({ id: m.id, latitude: m.latitude, longitude: m.longitude, kind: 'memory' as const, category: m.category })),
    ...explorer.ghosts.filter(g => !mine.has(g.id)).map(g => ({ id: g.id, latitude: g.latitude, longitude: g.longitude, kind: 'ghost' as const })),
  ].filter(p => Number.isFinite(p.latitude) && Number.isFinite(p.longitude));
  const memory = explorer.memories.find(m => m.id === selected);
  const ghost = explorer.ghosts.find(g => g.id === selected);
  const cityName = explorer.city?.name || 'your city';

  return <FieldPage title="Your map">
    <PremiumSheet visible={paywall} onClose={() => setPaywall(false)} />
    <View style={{ marginTop: -12, gap: 4 }}>
      <Text style={type.body}>The fog clears wherever you’ve saved a memory.</Text>
    </View>
    <FieldNotice error={explorer.error} retry={() => void explorer.reload()} />
    {explorer.centre
      ? <FogMap centre={explorer.centre} points={points} theme={mapTheme} height={440} selected={selected} onSelect={setSelected}>
          <View style={styles.badge}><Text style={styles.badgePercent}>{explorer.percent}%</Text><Text style={[type.small, { color: palette.ink }]}>of {cityName}{'\n'}uncovered</Text></View>
        </FogMap>
      : !explorer.loading && <View style={styles.empty}><Text style={type.heading}>Your map is still all fog</Text><Text style={type.body}>Finish a quest and the first patch of {cityName} will clear.</Text></View>}

    {(memory || ghost) && <View style={[styles.detail, { backgroundColor: memory ? categoryOf(memory.category).tint : '#E6E2FB' }]}>
      <CategorySticker category={memory?.category} ghost={!memory} size={40} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[type.label, { color: memory ? categoryOf(memory.category).ink : palette.ultraviolet }]}>{memory ? 'Your memory' : 'Ghost Note from a stranger'}</Text>
        <Text style={type.body}>{(memory ?? ghost)!.caption || memory?.prompt || 'A moment someone saved here.'}</Text>
        <Text style={type.small}>{new Date((memory ?? ghost)!.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</Text>
      </View>
    </View>}

    <View style={{ gap: 12 }}>
      <Text style={type.heading}>Map style</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 20 }} style={{ marginHorizontal: -20, paddingLeft: 20 }}>
        {mapThemes.map(theme => {
          const locked = theme.premium && !premium;
          const active = theme.id === mapTheme.id;
          return <Squish key={theme.id} label={`${theme.name} map style${locked ? ', Premium' : ''}`} selected={active} onPress={() => { if (!chooseMapTheme(theme)) setPaywall(true); }} style={[styles.themeCard, active && styles.themeActive]}>
            <LinearGradient colors={theme.swatch} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.themeSwatch}>
              {locked && <View style={styles.lock}><Lock size={14} color={palette.ink} /></View>}
            </LinearGradient>
            <Text style={[type.label, { color: palette.ink }]}>{theme.name}</Text>
            <Text style={[type.small, { fontSize: 12 }]}>{locked ? 'Premium' : active ? 'In use' : 'Free'}</Text>
          </Squish>;
        })}
      </ScrollView>
    </View>
  </FieldPage>;
}
const styles = StyleSheet.create({
  badge: { position: 'absolute', left: 12, top: 12, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: radii.md, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  badgePercent: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 30, color: palette.coral600 },
  empty: { borderRadius: radii.lg, padding: 24, gap: 8, backgroundColor: '#FFF3E2', minHeight: 240, justifyContent: 'center' },
  detail: { flexDirection: 'row', gap: 14, borderRadius: radii.lg, padding: 16, alignItems: 'flex-start' },
  themeCard: { width: 120, gap: 6, padding: 8, borderRadius: radii.md, backgroundColor: palette.white, borderWidth: 2, borderColor: 'transparent' },
  themeActive: { borderColor: palette.ink },
  themeSwatch: { height: 72, borderRadius: radii.sm, alignItems: 'flex-end', padding: 6 },
  lock: { width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
});
