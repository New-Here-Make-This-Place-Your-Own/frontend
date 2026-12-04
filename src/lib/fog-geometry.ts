import polygonClipping, { type MultiPolygon, type Polygon } from 'polygon-clipping';
import { LatLng, REVEAL_RADIUS_M } from './fog';

/** How far past the city the fog sheet reaches, in degrees. */
const EXTENT_DEG = 0.45;
/** Radius factors for the soft edge: fully clear inside the first, full fog outside the last. */
export const FEATHER = [0.62, 0.74, 0.86, 0.98, 1.1, 1.22, 1.34];

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
}

/** A wobbly ring around a cleared spot so the fog edge looks wispy, not drawn with a compass. */
export function wispyRing(centre: LatLng, radiusM: number, seed: string, steps = 48): [number, number][] {
  const s = hash(seed) * Math.PI * 2;
  const mPerDegLat = 111320;
  const mPerDegLng = 111320 * Math.cos((centre.latitude * Math.PI) / 180);
  const ring: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const wobble = 1 + 0.11 * Math.sin(3 * t + s) + 0.06 * Math.sin(7 * t + s * 2.3) + 0.035 * Math.sin(13 * t + s * 4.1);
    const r = radiusM * wobble;
    ring.push([centre.longitude + (Math.cos(t) * r) / mPerDegLng, centre.latitude + (Math.sin(t) * r) / mPerDegLat]);
  }
  ring.push(ring[0]);
  return ring;
}

type Spot = LatLng & { id: string };

function unionAt(spots: Spot[], factor: number): MultiPolygon {
  if (!spots.length) return [];
  const polys: Polygon[] = spots.map(s => [wispyRing(s, REVEAL_RADIUS_M * factor, s.id)]);
  return polygonClipping.union(polys[0], ...polys.slice(1));
}

/**
 * The fog sheet as bands: each band is the area between two feather radii, with
 * an opacity `o` from 0 (clear) to 1 (full fog). Bands never overlap, so the fog
 * texture is drawn once everywhere.
 */
export function fogBands(centre: LatLng, spots: Spot[]): GeoJSON.FeatureCollection {
  const world: Polygon = [[
    [centre.longitude - EXTENT_DEG, centre.latitude - EXTENT_DEG],
    [centre.longitude + EXTENT_DEG, centre.latitude - EXTENT_DEG],
    [centre.longitude + EXTENT_DEG, centre.latitude + EXTENT_DEG],
    [centre.longitude - EXTENT_DEG, centre.latitude + EXTENT_DEG],
    [centre.longitude - EXTENT_DEG, centre.latitude - EXTENT_DEG],
  ]];
  const features: GeoJSON.Feature[] = [];
  const push = (geometry: MultiPolygon, o: number) => {
    if (geometry.length) features.push({ type: 'Feature', properties: { o }, geometry: { type: 'MultiPolygon', coordinates: geometry } });
  };
  if (!spots.length) {
    push([world], 1);
    return { type: 'FeatureCollection', features };
  }
  const unions = FEATHER.map(f => unionAt(spots, f));
  const n = FEATHER.length;
  for (let i = 0; i < n - 1; i++) {
    const band = polygonClipping.difference(unions[i + 1], unions[i]);
    const t = (i + 1) / n;
    push(band, t * t * (3 - 2 * t));
  }
  push(polygonClipping.difference(world, unions[n - 1]), 1);
  return { type: 'FeatureCollection', features };
}
