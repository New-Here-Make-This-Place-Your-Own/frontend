import type { LayerSpecification, StyleSpecification } from '@maplibre/maplibre-react-native';
import type { MapTheme } from '@/theme/map-themes';

/**
 * MapLibre styles for each map mood. Every mood draws the same OpenMapTiles
 * vector data (served free by OpenFreeMap) in its own way: different road
 * shapes, building treatments, park fills, water and landmark badges, not just
 * different colours. The fog and find pins are added on top by FogMap.
 */
export const TILES_URL = 'https://tiles.openfreemap.org/planet';
export const GLYPHS_URL = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
export const ATTRIBUTION = '© OpenStreetMap contributors · OpenFreeMap';

type Layer = LayerSpecification;
type Exp = unknown[];
const SRC = 'openmaptiles';
const name: Exp = ['coalesce', ['get', 'name:latin'], ['get', 'name']];
const z = (...stops: number[]): Exp => ['interpolate', ['exponential', 1.5], ['zoom'], ...stops];
const cls = (...values: string[]): Exp => ['match', ['get', 'class'], values, true, false];
const MAJOR = ['motorway', 'trunk', 'primary', 'secondary'];
const MID = ['tertiary', 'minor'];
const SMALL = ['service', 'track', 'path'];

export const LANDMARK_KINDS = ['market', 'temple', 'fort', 'garden', 'light', 'landmark'] as const;
/** OpenMapTiles POI to one of our landmark badges. Anything else stays unlabelled. */
const landmarkKind: Exp = ['case',
  ['==', ['get', 'subclass'], 'marketplace'], 'market',
  ['==', ['get', 'class'], 'place_of_worship'], 'temple',
  ['any', ['==', ['get', 'class'], 'castle'], ['match', ['get', 'subclass'], ['fort', 'castle', 'ruins', 'city_wall'], true, false]], 'fort',
  ['any', ['==', ['get', 'subclass'], 'lighthouse'], ['==', ['get', 'class'], 'lighthouse']], 'light',
  ['match', ['get', 'subclass'], ['garden', 'park', 'botanical_garden'], true, false], 'garden',
  ['match', ['get', 'class'], ['attraction', 'monument', 'museum', 'art_gallery', 'castle'], true, false], 'landmark',
  ''];

type Look = {
  bg: string; water: string; park: string; label: string; halo: string; font: string[];
  upper?: boolean; spacing?: number; landmarkText: string; pitch: number;
  fog: { colour: string; opacity: number; puff: string; puffOpacity: number; shade: string; shadeOpacity: number };
};

const bold = ['Noto Sans Bold'], italic = ['Noto Sans Italic'];

export const looks: Record<string, Look> = {
  mist: { bg: '#F3F2F8', water: '#CFE3FF', park: '#D6F0DC', label: '#7A7590', halo: '#F3F2F8', font: bold, landmarkText: '#5B5770', pitch: 0,
    fog: { colour: '#F6F4FC', opacity: 0.86, puff: 'fog-puff-white', puffOpacity: 0.95, shade: 'fog-mist-b', shadeOpacity: 0.9 } },
  night: { bg: '#120E26', water: '#0C1A36', park: '#132A2B', label: '#9C93D6', halo: '#120E26', font: bold, upper: true, spacing: 0.15, landmarkText: '#C9C2F0', pitch: 0,
    fog: { colour: '#0B0918', opacity: 0.86, puff: 'fog-puff-night', puffOpacity: 0.9, shade: 'fog-night-b', shadeOpacity: 1 } },
  sorbet: { bg: '#FFF2EA', water: '#BFE4FF', park: '#C9F1C4', label: '#E0527F', halo: '#FFFFFF', font: bold, landmarkText: '#E0527F', pitch: 45,
    fog: { colour: '#FFE6EF', opacity: 0.82, puff: 'fog-puff-white', puffOpacity: 0.95, shade: 'fog-sorbet-b', shadeOpacity: 0.9 } },
  blueprint: { bg: '#1F45B5', water: '#1A3C9E', park: '#1F45B5', label: '#DDE6FF', halo: '#1F45B5', font: bold, upper: true, spacing: 0.12, landmarkText: '#FFFFFF', pitch: 0,
    fog: { colour: '#DCE5FF', opacity: 0.62, puff: 'fog-puff-white', puffOpacity: 0.75, shade: 'fog-blueprint-b', shadeOpacity: 1 } },
  neon: { bg: '#07070D', water: '#04081A', park: '#06231C', label: '#FF8BEB', halo: '#07070D', font: bold, landmarkText: '#9FFBFF', pitch: 50,
    fog: { colour: '#04040A', opacity: 0.9, puff: 'fog-puff-neon', puffOpacity: 0.9, shade: 'fog-neon-b', shadeOpacity: 1 } },
  jungle: { bg: '#E3F0CF', water: '#8FD3C9', park: '#5FAE68', label: '#5A3A1A', halo: '#EEF5E2', font: italic, landmarkText: '#5A3A1A', pitch: 0,
    fog: { colour: '#EEF6E4', opacity: 0.84, puff: 'fog-puff-white', puffOpacity: 0.95, shade: 'fog-jungle-b', shadeOpacity: 0.9 } },
};
export function lookFor(theme: MapTheme) { return looks[theme.id] ?? looks.mist; }

function water(id: string, l: Look): Layer[] {
  const out: Layer[] = [
    { id: 'water', type: 'fill', source: SRC, 'source-layer': 'water', paint: { 'fill-color': l.water } } as unknown as Layer,
    { id: 'waterway', type: 'line', source: SRC, 'source-layer': 'waterway', paint: { 'line-color': l.water, 'line-width': z(12, 1, 18, 8) } } as unknown as Layer,
  ];
  if (id === 'blueprint') {
    out[0] = { id: 'water', type: 'fill', source: SRC, 'source-layer': 'water', paint: { 'fill-pattern': 'pat-waterhatch' } } as unknown as Layer;
    out.push({ id: 'shore', type: 'line', source: SRC, 'source-layer': 'water', paint: { 'line-color': '#FFFFFF', 'line-width': 1.4 } } as unknown as Layer,
      { id: 'shore-2', type: 'line', source: SRC, 'source-layer': 'water', paint: { 'line-color': '#FFFFFF', 'line-width': 0.6, 'line-offset': 5, 'line-opacity': 0.7 } } as unknown as Layer);
  } else if (id === 'sorbet') {
    out[0] = { id: 'water', type: 'fill', source: SRC, 'source-layer': 'water', paint: { 'fill-pattern': 'pat-waves' } } as unknown as Layer;
    out.push({ id: 'shore', type: 'line', source: SRC, 'source-layer': 'water', paint: { 'line-color': '#FFFFFF', 'line-width': 4, 'line-opacity': 0.9 } } as unknown as Layer);
  } else if (id === 'neon') {
    out[0] = { id: 'water', type: 'fill', source: SRC, 'source-layer': 'water', paint: { 'fill-pattern': 'pat-scan' } } as unknown as Layer;
    out.push({ id: 'shore-glow', type: 'line', source: SRC, 'source-layer': 'water', paint: { 'line-color': '#00F0FF', 'line-width': 6, 'line-blur': 5, 'line-opacity': 0.5 } } as unknown as Layer,
      { id: 'shore', type: 'line', source: SRC, 'source-layer': 'water', paint: { 'line-color': '#00F0FF', 'line-width': 1.3 } } as unknown as Layer);
  } else if (id === 'jungle') {
    [6, 13, 22].forEach((offset, i) => out.push({ id: `shore-${i}`, type: 'line', source: SRC, 'source-layer': 'water',
      paint: { 'line-color': '#2F7F86', 'line-width': 1.2 - i * 0.3, 'line-opacity': 0.7 - i * 0.2, 'line-offset': offset } } as unknown as Layer));
  } else if (id === 'night') {
    out.push({ id: 'shore', type: 'line', source: SRC, 'source-layer': 'water', paint: { 'line-color': '#CFE3FF', 'line-width': 1, 'line-opacity': 0.25, 'line-blur': 2 } } as unknown as Layer);
  } else {
    out.push({ id: 'shore', type: 'line', source: SRC, 'source-layer': 'water', paint: { 'line-color': '#FFFFFF', 'line-width': 2, 'line-opacity': 0.7, 'line-offset': 4 } } as unknown as Layer);
  }
  return out;
}

function greenery(id: string, l: Look): Layer[] {
  const filter = ['any', ['==', ['get', 'class'], 'wood'], ['==', ['get', 'class'], 'grass'], ['==', ['get', 'class'], 'park']];
  const fill = (paint: object): Layer[] => [
    { id: 'landcover', type: 'fill', source: SRC, 'source-layer': 'landcover', filter, paint } as unknown as Layer,
    { id: 'park', type: 'fill', source: SRC, 'source-layer': 'park', paint } as unknown as Layer,
  ];
  if (id === 'sorbet') return fill({ 'fill-pattern': 'pat-lollipop' });
  if (id === 'jungle') return fill({ 'fill-pattern': 'pat-canopy' });
  if (id === 'neon') return [...fill({ 'fill-pattern': 'pat-dots' }),
    { id: 'park-edge', type: 'line', source: SRC, 'source-layer': 'park', paint: { 'line-color': '#3CFFB1', 'line-opacity': 0.6, 'line-width': 1 } } as unknown as Layer];
  if (id === 'blueprint') return [...fill({ 'fill-pattern': 'pat-stipple' }),
    { id: 'park-edge', type: 'line', source: SRC, 'source-layer': 'park', paint: { 'line-color': '#FFFFFF', 'line-width': 1, 'line-dasharray': [4, 3] } } as unknown as Layer];
  return fill({ 'fill-color': l.park });
}

function roads(id: string, l: Look): Layer[] {
  const line = (key: string, classes: string[], paint: object, layout: object = {}): Layer => ({
    id: key, type: 'line', source: SRC, 'source-layer': 'transportation', filter: cls(...classes),
    layout: { 'line-cap': 'round', 'line-join': 'round', ...layout }, paint } as unknown as Layer);
  const mainW = z(12, 2.5, 18, 22), midW = z(13, 1, 18, 12), smallW = z(14, 0.5, 18, 5);
  switch (id) {
    case 'night': return [
      line('road-small', SMALL, { 'line-color': '#1B1636', 'line-width': smallW }),
      line('road-mid', MID, { 'line-color': '#221C40', 'line-width': midW }),
      line('road-main', MAJOR, { 'line-color': '#2E2756', 'line-width': mainW }),
      line('streetlights', [...MAJOR, 'tertiary'], { 'line-color': '#FFC861', 'line-width': z(12, 1.4, 18, 4), 'line-blur': 1.2, 'line-dasharray': [0, 3.2] }),
    ];
    case 'sorbet': return [
      line('road-small', SMALL, { 'line-color': '#FFFFFF', 'line-width': smallW }),
      line('road-mid-case', MID, { 'line-color': '#FFD3E0', 'line-width': z(13, 2, 18, 16) }),
      line('road-mid', MID, { 'line-color': '#FFFFFF', 'line-width': midW }),
      line('road-main-case', MAJOR, { 'line-color': '#FFB3C7', 'line-width': z(12, 4, 18, 30) }),
      line('road-main', MAJOR, { 'line-color': '#FFFFFF', 'line-width': mainW }),
    ];
    case 'blueprint': return [
      line('road-small', SMALL, { 'line-color': '#9FB4F2', 'line-width': 0.7, 'line-opacity': 0.7 }),
      line('road-mid-case', MID, { 'line-color': '#FFFFFF', 'line-width': z(13, 1.5, 18, 12) }),
      line('road-mid', MID, { 'line-color': l.bg, 'line-width': z(13, 0.4, 18, 10) }),
      line('road-main-case', MAJOR, { 'line-color': '#FFFFFF', 'line-width': z(12, 3, 18, 24) }),
      line('road-main', MAJOR, { 'line-color': l.bg, 'line-width': z(12, 1.6, 18, 21) }),
    ];
    case 'neon': return [
      line('road-small', [...SMALL, ...MID], { 'line-color': '#2A1F3D', 'line-width': z(13, 0.6, 18, 4) }),
      line('road-glow', MAJOR, { 'line-color': '#FF2BD6', 'line-width': z(12, 6, 18, 26), 'line-blur': z(12, 4, 18, 16), 'line-opacity': 0.55 }),
      line('road-mid-glow', ['tertiary'], { 'line-color': '#00F0FF', 'line-width': z(13, 3, 18, 12), 'line-blur': 4, 'line-opacity': 0.35 }),
      line('road-main', MAJOR, { 'line-color': '#FF8BEB', 'line-width': z(12, 1, 18, 3) }),
    ];
    case 'jungle': return [
      line('road-small', [...SMALL, 'minor'], { 'line-color': '#B8CC98', 'line-width': z(14, 1, 18, 3), 'line-dasharray': [0.2, 2.5] }),
      line('trail-bed', [...MAJOR, 'tertiary'], { 'line-color': '#E9D6AE', 'line-width': z(12, 3, 18, 18) }),
      line('trail', [...MAJOR, 'tertiary'], { 'line-color': '#A8743F', 'line-width': z(12, 1, 18, 3), 'line-dasharray': [3, 2.5] }, { 'line-cap': 'butt' }),
    ];
    default: return [
      line('road-small', SMALL, { 'line-color': '#FFFFFF', 'line-width': smallW }),
      line('road-mid', MID, { 'line-color': '#FFFFFF', 'line-width': midW }),
      line('road-main-case', MAJOR, { 'line-color': '#E2DEEE', 'line-width': z(12, 4, 18, 28) }),
      line('road-main', MAJOR, { 'line-color': '#FFFFFF', 'line-width': mainW }),
    ];
  }
}

function buildings(id: string): Layer[] {
  const B = { source: SRC, 'source-layer': 'building', minzoom: 13 };
  const height: Exp = ['coalesce', ['get', 'render_height'], 8];
  switch (id) {
    case 'night': return [
      { id: 'building', type: 'fill', ...B, paint: { 'fill-color': '#221B40' } } as unknown as Layer,
      { id: 'windows', type: 'symbol', ...B, minzoom: 15, layout: { 'icon-image': 'window', 'icon-size': 0.9, 'icon-padding': 6 } } as unknown as Layer,
    ];
    case 'sorbet': return [{ id: 'building', type: 'fill-extrusion', ...B, paint: {
      'fill-extrusion-color': ['match', ['%', ['to-number', height, 8], 5], 0, '#FFC7D6', 1, '#FFE0B0', 2, '#D6CCFF', 3, '#C2F0DD', '#C7E6FF'],
      'fill-extrusion-height': ['*', height, 0.8], 'fill-extrusion-opacity': 0.95 } } as unknown as Layer];
    case 'blueprint': return [
      { id: 'building', type: 'fill', ...B, paint: { 'fill-pattern': 'pat-hatch' } } as unknown as Layer,
      { id: 'building-edge', type: 'line', ...B, paint: { 'line-color': '#FFFFFF', 'line-width': 0.8, 'line-opacity': 0.9 } } as unknown as Layer,
    ];
    case 'neon': return [{ id: 'building', type: 'fill-extrusion', ...B, paint: {
      'fill-extrusion-color': '#0E1022', 'fill-extrusion-height': height, 'fill-extrusion-opacity': 0.85 } } as unknown as Layer,
      { id: 'building-edge', type: 'line', ...B, paint: { 'line-color': '#00F0FF', 'line-width': 0.7, 'line-opacity': 0.55 } } as unknown as Layer];
    case 'jungle': return [{ id: 'building', type: 'fill', ...B, paint: { 'fill-color': '#C9B48A', 'fill-outline-color': '#8C6A3E', 'fill-opacity': 0.8 } } as unknown as Layer];
    default: return [
      { id: 'building-shadow', type: 'fill', ...B, paint: { 'fill-color': '#DAD5EA', 'fill-translate': [1.5, 2] } } as unknown as Layer,
      { id: 'building', type: 'fill', ...B, paint: { 'fill-color': '#ECE8F6' } } as unknown as Layer,
    ];
  }
}

function labels(id: string, l: Look): Layer[] {
  const text = (field: Exp): Exp => (l.upper ? ['upcase', field] : field);
  return [
    { id: 'road-label', type: 'symbol', source: SRC, 'source-layer': 'transportation_name', minzoom: 14,
      layout: { 'symbol-placement': 'line', 'text-field': text(name), 'text-font': l.font, 'text-size': z(14, 9, 18, 13), 'text-letter-spacing': l.spacing ?? 0.02 },
      paint: { 'text-color': l.label, 'text-halo-color': l.halo, 'text-halo-width': 1.5 } } as unknown as Layer,
    { id: 'place-label', type: 'symbol', source: SRC, 'source-layer': 'place', filter: cls('suburb', 'neighbourhood', 'quarter', 'town', 'village'),
      layout: { 'text-field': text(name), 'text-font': l.font, 'text-size': z(11, 11, 16, 16), 'text-letter-spacing': (l.spacing ?? 0) + (id === 'mist' ? 0.2 : 0.05),
        'text-transform': id === 'mist' ? 'uppercase' : 'none' },
      paint: { 'text-color': l.label, 'text-opacity': 0.8, 'text-halo-color': l.halo, 'text-halo-width': 1.5 } } as unknown as Layer,
    { id: 'landmarks', type: 'symbol', source: SRC, 'source-layer': 'poi', minzoom: 13, filter: ['!=', landmarkKind, ''],
      layout: { 'icon-image': ['concat', `lm-${id}-`, landmarkKind], 'icon-size': 1, 'symbol-sort-key': ['get', 'rank'],
        'text-field': text(name), 'text-font': l.font, 'text-size': id === 'jungle' ? 13 : 10, 'text-offset': [0, 1.9], 'text-anchor': 'top',
        'text-optional': true, 'text-max-width': 8, 'text-letter-spacing': l.spacing ?? 0 },
      paint: { 'text-color': l.landmarkText, 'text-halo-color': l.halo, 'text-halo-width': 1.6 } } as unknown as Layer,
  ];
}

/** The static base map for a mood. */
export function baseStyle(theme: MapTheme): StyleSpecification {
  const id = looks[theme.id] ? theme.id : 'mist';
  const l = looks[id];
  const background: Layer = id === 'blueprint'
    ? { id: 'background', type: 'background', paint: { 'background-pattern': 'pat-grid' } } as unknown as Layer
    : { id: 'background', type: 'background', paint: { 'background-color': l.bg } } as unknown as Layer;
  return {
    version: 8,
    name: `new-here-${id}`,
    glyphs: GLYPHS_URL,
    sources: { [SRC]: { type: 'vector', url: TILES_URL, attribution: ATTRIBUTION } },
    layers: [background, ...greenery(id, l), ...water(id, l), ...roads(id, l), ...buildings(id), ...labels(id, l)],
  };
}

/** Fog layers over the `fog` GeoJSON source. `breath` (0 to 1) slowly shifts the cloud layers. */
export function fogLayers(theme: MapTheme, breath: number): Layer[] {
  const f = lookFor(theme).fog;
  const o = (k: number): Exp => ['*', ['get', 'o'], k];
  return [
    { id: 'fog-base', type: 'fill', source: 'fog', paint: { 'fill-color': f.colour, 'fill-opacity': o(f.opacity), 'fill-antialias': false } } as unknown as Layer,
    { id: 'fog-puff', type: 'fill', source: 'fog', paint: { 'fill-pattern': f.puff, 'fill-opacity': o(f.puffOpacity * (0.55 + 0.45 * breath)), 'fill-antialias': false } } as unknown as Layer,
    { id: 'fog-shade', type: 'fill', source: 'fog', paint: { 'fill-pattern': f.shade, 'fill-opacity': o(f.shadeOpacity * (1 - 0.45 * breath)), 'fill-antialias': false } } as unknown as Layer,
  ];
}

/** Find and Ghost Note pins over the `finds` GeoJSON source. */
export function pinLayers(theme: MapTheme): Layer[] {
  if (theme.id === 'jungle' || theme.id === 'blueprint') {
    return [{ id: 'pins', type: 'symbol', source: 'finds', layout: {
      'icon-image': theme.id === 'jungle' ? 'pin-x' : 'pin-cross', 'icon-allow-overlap': true,
      'icon-size': ['case', ['get', 'selected'], 1.35, ['==', ['get', 'kind'], 'ghost'], 0.8, 1] } } as unknown as Layer];
  }
  const selected: Exp = ['get', 'selected'];
  return [
    { id: 'pin-halo', type: 'circle', source: 'finds', paint: { 'circle-color': ['get', 'hue'], 'circle-opacity': ['case', selected, 0.3, 0.18], 'circle-radius': ['case', selected, 24, 17], 'circle-blur': 0.4 } } as unknown as Layer,
    { id: 'pin-ring', type: 'circle', source: 'finds', paint: { 'circle-color': '#FFFFFF', 'circle-radius': ['case', selected, 13, ['==', ['get', 'kind'], 'ghost'], 8, 10],
      'circle-stroke-color': ['case', selected, '#0F0E17', ['get', 'hue']], 'circle-stroke-width': ['case', selected, 3.5, 3] } } as unknown as Layer,
    { id: 'pin-dot', type: 'circle', source: 'finds', paint: { 'circle-color': ['get', 'hue'], 'circle-radius': ['case', ['==', ['get', 'kind'], 'ghost'], 3, 4.5] } } as unknown as Layer,
  ];
}

export function cameraPitch(theme: MapTheme) { return lookFor(theme).pitch; }
