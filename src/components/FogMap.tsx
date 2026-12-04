import { ReactNode, useState } from 'react';
import { LayoutChangeEvent, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Defs, G, Line, Mask, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Minus, Plus, LocateFixed } from 'lucide-react-native';
import { LatLng, metresPerPixel, project, REVEAL_RADIUS_M, visibleTiles } from '@/lib/fog';
import { MapTheme, tileUrl } from '@/theme/map-themes';
import { categoryOf, palette, radii } from '@/theme/pop';
import { tap } from '@/lib/haptics';

export type FogPoint = LatLng & { id: string; kind: 'memory' | 'ghost'; category?: string | null };

const MIN_ZOOM = 12, MAX_ZOOM = 17;

/**
 * A custom tile map with a fog layer. Places you saved a memory clear the
 * fog in a soft circle and are painted in their category colour.
 */
export function FogMap({ centre, points, theme, height = 420, selected, onSelect, children }: {
  centre: LatLng; points: FogPoint[]; theme: MapTheme; height?: number; selected?: string | null;
  onSelect?: (id: string) => void; children?: ReactNode;
}) {
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(14);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pan] = useState(() => {
    let last = { x: 0, y: 0 };
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
      onPanResponderGrant: () => { last = { x: 0, y: 0 }; },
      onPanResponderMove: (_e, g) => {
        const dx = g.dx - last.x, dy = g.dy - last.y;
        last = { x: g.dx, y: g.dy };
        setOffset(o => ({ x: o.x - dx, y: o.y - dy }));
      },
    });
  });

  const origin = project(centre, zoom);
  const view = { x: origin.x + offset.x, y: origin.y + offset.y };
  const toScreen = (p: LatLng) => { const w = project(p, zoom); return { x: w.x - view.x + width / 2, y: w.y - view.y + height / 2 }; };
  const radius = REVEAL_RADIUS_M / metresPerPixel(centre.latitude, zoom);
  const memories = points.filter(p => p.kind === 'memory');
  const paints = [...new Set(memories.map(p => paintFor(theme, p)))];
  const setZoomKeepingCentre = (next: number) => {
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next));
    tap(); setOffset(o => ({ x: o.x * 2 ** (z - zoom), y: o.y * 2 ** (z - zoom) })); setZoom(z);
  };

  return <View style={[styles.frame, { height }]} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} {...pan.panHandlers}>
    {width > 0 && <>
      {visibleTiles(view, width, height, zoom).map(t => <Image key={`${t.z}/${t.x}/${t.y}/${t.left}`} source={{ uri: tileUrl(theme, t.z, t.x, t.y) }} style={{ position: 'absolute', left: t.left, top: t.top, width: 256, height: 256 }} transition={150} accessible={false} />)}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="clear" cx="50%" cy="50%" r="50%">
            <Stop offset="0.55" stopColor="#000" stopOpacity={1} />
            <Stop offset="1" stopColor="#000" stopOpacity={0} />
          </RadialGradient>
          {paints.map((colour, i) => <RadialGradient key={colour} id={`paint${i}`} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colour} stopOpacity={theme.paintOpacity * 1.6} />
            <Stop offset="0.7" stopColor={colour} stopOpacity={theme.paintOpacity} />
            <Stop offset="1" stopColor={colour} stopOpacity={0} />
          </RadialGradient>)}
          <Mask id="fog" x="0" y="0" width={width} height={height} maskUnits="userSpaceOnUse">
            <Rect x="0" y="0" width={width} height={height} fill="#fff" />
            {memories.map(p => { const s = toScreen(p); return <Circle key={p.id} cx={s.x} cy={s.y} r={radius * 1.25} fill="url(#clear)" />; })}
          </Mask>
        </Defs>
        {memories.map(p => { const s = toScreen(p); return <Circle key={`paint-${p.id}`} cx={s.x} cy={s.y} r={radius * 1.1} fill={`url(#paint${paints.indexOf(paintFor(theme, p))})`} />; })}
        <G mask="url(#fog)">
          <Rect x="0" y="0" width={width} height={height} fill={theme.fog} fillOpacity={theme.fogOpacity} />
          {theme.grid && gridLines(width, height).map((l, i) => <Line key={i} {...l} stroke={theme.grid} strokeWidth={1} />)}
        </G>
        {points.map(p => {
          const s = toScreen(p); const active = p.id === selected; const ghost = p.kind === 'ghost';
          return <Circle key={`pin-${p.id}`} cx={s.x} cy={s.y} r={active ? 11 : ghost ? 6 : 8} fill={ghost ? theme.ghost : theme.pin}
            stroke={palette.white} strokeWidth={active ? 4 : 2.5} onPress={() => { tap(); onSelect?.(p.id); }} />;
        })}
      </Svg>
    </>}
    {children}
    <View style={styles.controls}>
      <MapButton label="Zoom in" onPress={() => setZoomKeepingCentre(zoom + 1)}><Plus size={18} color={palette.ink} /></MapButton>
      <MapButton label="Zoom out" onPress={() => setZoomKeepingCentre(zoom - 1)}><Minus size={18} color={palette.ink} /></MapButton>
      <MapButton label="Back to centre" onPress={() => { tap(); setOffset({ x: 0, y: 0 }); }}><LocateFixed size={18} color={palette.ink} /></MapButton>
    </View>
    <Text style={styles.credit}>© OpenStreetMap contributors © CARTO</Text>
  </View>;
}

function paintFor(theme: MapTheme, p: FogPoint) { return theme.paint === 'category' ? categoryOf(p.category).hue : theme.paint; }
function gridLines(width: number, height: number) {
  const lines = [];
  for (let x = 0; x < width; x += 22) lines.push({ x1: x, y1: 0, x2: x, y2: height });
  for (let y = 0; y < height; y += 22) lines.push({ x1: 0, y1: y, x2: width, y2: y });
  return lines;
}
function MapButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.mapButton, pressed && { transform: [{ scale: 0.92 }] }]}>{children}</Pressable>;
}

const styles = StyleSheet.create({
  frame: { width: '100%', overflow: 'hidden', borderRadius: radii.lg, backgroundColor: '#EFE6D8' },
  controls: { position: 'absolute', right: 12, top: 12, gap: 8 },
  mapButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  credit: { position: 'absolute', right: 8, bottom: 6, fontSize: 9, color: '#3d3a35', backgroundColor: 'rgba(255,255,255,0.7)', paddingHorizontal: 4, borderRadius: 4 },
});
