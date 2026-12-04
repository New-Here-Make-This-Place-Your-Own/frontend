import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { LocateFixed, Minus, Plus } from 'lucide-react-native';
import { LatLng } from '@/lib/fog';
import { fogBands } from '@/lib/fog-geometry';
import { ATTRIBUTION } from '@/lib/map-style';
import { MapTheme } from '@/theme/map-themes';
import { categoryOf, palette, radii } from '@/theme/pop';

export type FogPoint = LatLng & { id: string; kind: 'memory' | 'ghost'; category?: string | null };

export type FogMapProps = {
  centre: LatLng; points: FogPoint[]; theme: MapTheme; height?: number; selected?: string | null;
  onSelect?: (id: string | null) => void; children?: ReactNode; fullBleed?: boolean; controlsTop?: number; creditBottom?: number;
};

export const MIN_ZOOM = 11, MAX_ZOOM = 18, START_ZOOM = 14.5;

/** GeoJSON for the fog bands and the pins. Only your own finds clear the fog. */
export function useFogData(centre: LatLng, points: FogPoint[], theme: MapTheme, selected?: string | null) {
  const memories = useMemo(() => points.filter(p => p.kind === 'memory'), [points]);
  const fog = useMemo(() => fogBands(centre, memories), [centre, memories]);
  const finds = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: points.map(p => ({
      type: 'Feature', id: p.id,
      properties: {
        id: p.id, kind: p.kind, selected: p.id === selected,
        hue: p.kind === 'ghost' ? theme.ghost : theme.paint === 'category' ? categoryOf(p.category).hue : theme.pin,
      },
      geometry: { type: 'Point', coordinates: [p.longitude, p.latitude] },
    })),
  }), [points, selected, theme]);
  return { fog, finds };
}

/** A slow 0..1..0 swell (about 16 seconds) that makes the fog clouds shift. Still when motion is reduced. */
export function useBreath() {
  const reduced = useReducedMotion();
  const [breath, setBreath] = useState(0.5);
  useEffect(() => {
    if (reduced) return;
    const start = Date.now();
    const id = setInterval(() => setBreath(0.5 + 0.5 * Math.sin(((Date.now() - start) / 16000) * Math.PI * 2)), 120);
    return () => clearInterval(id);
  }, [reduced]);
  return reduced ? 0.5 : breath;
}

export function MapControls({ top, onZoomIn, onZoomOut, onRecentre }: { top: number; onZoomIn: () => void; onZoomOut: () => void; onRecentre: () => void }) {
  return <View style={[styles.controls, { top }]}>
    <MapButton label="Zoom in" onPress={onZoomIn}><Plus size={18} color={palette.ink} /></MapButton>
    <MapButton label="Zoom out" onPress={onZoomOut}><Minus size={18} color={palette.ink} /></MapButton>
    <MapButton label="Back to centre" onPress={onRecentre}><LocateFixed size={18} color={palette.ink} /></MapButton>
  </View>;
}

export function MapCredit({ bottom }: { bottom: number }) {
  return <Text style={[styles.credit, { bottom }]}>{ATTRIBUTION}</Text>;
}

function MapButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.mapButton, pressed && { transform: [{ scale: 0.92 }] }]}>{children}</Pressable>;
}

export const styles = StyleSheet.create({
  frame: { width: '100%', overflow: 'hidden', borderRadius: radii.lg, backgroundColor: '#EEF0F7' },
  controls: { position: 'absolute', right: 16, top: 12, gap: 8 },
  mapButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.96)', alignItems: 'center', justifyContent: 'center', shadowColor: palette.ink, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 3 },
  credit: { position: 'absolute', right: 8, bottom: 6, fontSize: 9, color: '#3F3B52', backgroundColor: 'rgba(255,255,255,0.7)', paddingHorizontal: 4, borderRadius: 4 },
});
