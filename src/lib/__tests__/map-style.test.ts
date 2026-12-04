import { describe, expect, it } from '@jest/globals';
import { validateStyleMin } from '@maplibre/maplibre-gl-style-spec';
import { fogBands, FEATHER, wispyRing } from '@/lib/fog-geometry';
import { REVEAL_RADIUS_M, distanceMetres } from '@/lib/fog';
import { mapImages } from '@/lib/map-images';
import { baseStyle, fogLayers, LANDMARK_KINDS, pinLayers } from '@/lib/map-style';
import { mapThemes } from '@/theme/map-themes';

const centre = { latitude: -20.1609, longitude: 57.5012 };

const IMAGE_KEYS = ['fill-pattern', 'background-pattern', 'icon-image'];
function imagesUsed(value: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach(v => imagesUsed(v, found));
  else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      if (IMAGE_KEYS.includes(key) && typeof v === 'string') found.add(v);
      else imagesUsed(v, found);
    }
  }
  return found;
}

describe('map moods', () => {
  it.each(mapThemes.map(t => [t.id, t] as const))('%s is a valid MapLibre style with its own look', (_id, theme) => {
    const style = baseStyle(theme);
    const full = {
      ...style,
      sources: { ...style.sources, fog: { type: 'geojson', data: fogBands(centre, []) }, finds: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } } },
      layers: [...style.layers, ...fogLayers(theme, 0.5), ...pinLayers(theme)],
    };
    expect(validateStyleMin(full as never)).toEqual([]);
    for (const image of imagesUsed(full)) expect(mapImages).toHaveProperty([image]);
    for (const kind of LANDMARK_KINDS) expect(mapImages).toHaveProperty([`lm-${theme.id}-${kind}`]);
  });

  it('gives every mood a different set of layers, not just new colours', () => {
    const shapes = mapThemes.map(t => baseStyle(t).layers.map(l => `${l.id}:${l.type}`).join(','));
    expect(new Set(shapes).size).toBe(mapThemes.length);
  });
});

describe('fog bands', () => {
  it('covers everything in full fog before the first find', () => {
    const fog = fogBands(centre, []);
    expect(fog.features).toHaveLength(1);
    expect(fog.features[0].properties).toEqual({ o: 1 });
  });

  it('feathers the edge around each find from clear to full fog', () => {
    const fog = fogBands(centre, [{ id: 'a', ...centre }, { id: 'b', latitude: centre.latitude + 0.003, longitude: centre.longitude }]);
    const opacities = fog.features.map(f => f.properties?.o as number);
    expect(opacities).toHaveLength(FEATHER.length);
    expect([...opacities].sort((x, y) => x - y)).toEqual(opacities);
    expect(opacities.at(-1)).toBe(1);
    expect(opacities[0]).toBeGreaterThan(0);
  });

  it('draws a wobbly ring that stays near the reveal radius', () => {
    const ring = wispyRing(centre, REVEAL_RADIUS_M, 'memory-1');
    const distances = ring.map(([longitude, latitude]) => distanceMetres(centre, { latitude, longitude }));
    expect(Math.min(...distances)).toBeGreaterThan(REVEAL_RADIUS_M * 0.75);
    expect(Math.max(...distances)).toBeLessThan(REVEAL_RADIUS_M * 1.25);
    expect(new Set(distances.map(d => Math.round(d))).size).toBeGreaterThan(10);
  });
});
