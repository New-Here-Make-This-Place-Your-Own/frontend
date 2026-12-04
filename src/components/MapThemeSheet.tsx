import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Lock } from 'lucide-react-native';
import { Squish } from './FieldUI';
import { ArrowButton, TwoTone } from './Glow';
import { MapTheme, mapThemes } from '@/theme/map-themes';
import { palette, radii, type } from '@/theme/pop';

/** A tiny drawing of the theme: fog, water, roads, a cleared glow and a pin. */
export function ThemePreview({ theme, height = 74 }: { theme: MapTheme; height?: number }) {
  const glow = theme.paint === 'category' ? palette.violet : theme.paint;
  return <Svg width="100%" height={height} viewBox="0 0 100 74" preserveAspectRatio="none">
    <Rect width={100} height={74} fill={theme.fog} />
    <Path d="M0 0 H22 C 16 30, 8 50, 0 64 Z" fill={theme.swatch[1]} opacity={0.35} />
    <Path d="M14 44 C 40 40, 70 48, 100 38" stroke={theme.grid ? '#FFFFFF' : theme.swatch[1]} strokeOpacity={0.6} strokeWidth={3.5} fill="none" />
    <Path d="M52 0 C 54 30, 48 56, 56 74" stroke={theme.grid ? '#FFFFFF' : theme.swatch[1]} strokeOpacity={0.6} strokeWidth={3.5} fill="none" />
    <Circle cx={40} cy={42} r={17} fill={glow} opacity={0.45} />
    <Circle cx={40} cy={42} r={5} fill="#FFFFFF" stroke={theme.pin} strokeWidth={2.5} />
  </Svg>;
}

/** Bottom sheet for picking a map mood. Plus themes show a lock and open the Plus sheet. */
export function MapThemeSheet({ visible, current, premium, onPick, onLocked, onClose }: {
  visible: boolean; current: MapTheme; premium: boolean; onPick: (theme: MapTheme) => void; onLocked: () => void; onClose: () => void;
}) {
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <Pressable accessibilityLabel="Close" style={styles.scrim} onPress={onClose} />
    <View style={styles.sheet}>
      <View style={styles.grabber} />
      <TwoTone lead="Pick your" strong="map mood" size={24} />
      <Text style={[type.small, { marginTop: -6 }]}>The mist and colours change; your cleared places stay.</Text>
      <View style={styles.grid}>
        {mapThemes.map(theme => {
          const locked = theme.premium && !premium;
          const active = theme.id === current.id;
          return <View key={theme.id} style={styles.cell}><Squish label={`${theme.name} map theme${locked ? ', with Plus' : ''}`} selected={active}
            onPress={() => { if (locked) onLocked(); else onPick(theme); }} style={[styles.tile, active && styles.tileOn]}>
            <View style={styles.preview}><ThemePreview theme={theme} /></View>
            <View style={styles.tileRow}>
              <Text style={[type.label, { color: palette.ink, fontSize: 13 }]} numberOfLines={1}>{theme.name}</Text>
              {locked && <Lock size={13} color={palette.violet600} strokeWidth={2.6} />}
            </View>
          </Squish></View>;
        })}
      </View>
      {!premium && <Text style={[type.small, { textAlign: 'center' }]}>Sorbet, Blueprint, Neon Tide and Jungle come with Plus.</Text>}
      <ArrowButton label="Done" onPress={onClose} />
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(15,14,23,0.35)' },
  sheet: { backgroundColor: palette.paper, borderTopLeftRadius: radii.sheet, borderTopRightRadius: radii.sheet, padding: 20, paddingTop: 12, paddingBottom: 36, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' },
  grabber: { width: 40, height: 5, borderRadius: 3, backgroundColor: '#DAD6E8', alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '31%', flexGrow: 1 },
  tile: { padding: 5, borderRadius: 22, backgroundColor: palette.white, gap: 6, shadowColor: palette.ink, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 },
  tileOn: { borderWidth: 2.5, borderColor: palette.ink, padding: 2.5, transform: [{ scale: 1.03 }] },
  preview: { borderRadius: 17, overflow: 'hidden' },
  tileRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingBottom: 5, gap: 4 },
});
