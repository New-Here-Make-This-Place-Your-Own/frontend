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
export function FogMap({ centre, points, theme, height = 420, selected, onSelect, children, fullBleed = false, controlsTop = 12, creditBottom = 6 }: {
  centre: LatLng; points: FogPoint[]; theme: MapTheme; height?: number; selected?: string | null;
  onSelect?: (id: string) => void; children?: ReactNode; fullBleed?: boolean; controlsTop?: number; creditBottom?: number;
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

  return <View style={[styles.frame, fullBleed && { borderRadius: 0 }, { height }]} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} {...pan.panHandlers}>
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
          const hue = ghost ? theme.ghost : theme.paint === 'category' ? categoryOf(p.category).hue : theme.pin;
          return <G key={`pin-${p.id}`}>
            {active && <Circle cx={s.x} cy={s.y} r={22} fill={hue} fillOpacity={0.22} />}
            <Circle cx={s.x} cy={s.y} r={active ? 14 : ghost ? 9 : 11} fill={palette.white} stroke={active ? palette.ink : hue} strokeWidth={active ? 3.5 : 3} />
            <Circle cx={s.x} cy={s.y} r={ghost ? 3 : 4.5} fill={hue} />
          </G>;
        })}
      </Svg>
      {onSelect && points.map(p => {
        const s = toScreen(p);
        return <Pressable key={`hit-${p.id}`} accessibilityRole="button" accessibilityLabel={p.kind === 'ghost' ? 'Ghost Note' : `${categoryOf(p.category).label} find`}
          onPress={() => { tap(); onSelect(p.id); }} style={[styles.hit, { left: s.x - 22, top: s.y - 22 }]} />;
      })}
    </>}
    {children}
    <View style={[styles.controls, { top: controlsTop }]}>
      <MapButton label="Zoom in" onPress={() => setZoomKeepingCentre(zoom + 1)}><Plus size={18} color={palette.ink} /></MapButton>
      <MapButton label="Zoom out" onPress={() => setZoomKeepingCentre(zoom - 1)}><Minus size={18} color={palette.ink} /></MapButton>
      <MapButton label="Back to centre" onPress={() => { tap(); setOffset({ x: 0, y: 0 }); }}><LocateFixed size={18} color={palette.ink} /></MapButton>
    </View>
    <Text style={[styles.credit, { bottom: creditBottom }]}>© OpenStreetMap contributors © CARTO</Text>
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
  frame: { width: '100%', overflow: 'hidden', borderRadius: radii.lg, backgroundColor: '#EEF0F7' },
  hit: { position: 'absolute', width: 44, height: 44, borderRadius: 22 },
  controls: { position: 'absolute', right: 16, top: 12, gap: 8 },
  mapButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.96)', alignItems: 'center', justifyContent: 'center', shadowColor: palette.ink, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 3 },
  credit: { position: 'absolute', right: 8, bottom: 6, fontSize: 9, color: '#3F3B52', backgroundColor: 'rgba(255,255,255,0.7)', paddingHorizontal: 4, borderRadius: 4 },
});
