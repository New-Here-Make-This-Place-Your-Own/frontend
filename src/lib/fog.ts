/** Geometry for the fog-of-war map: Web Mercator tiles and "% uncovered". */
export type LatLng = { latitude: number; longitude: number };

const TILE = 256;
export function worldSize(zoom: number) { return TILE * 2 ** zoom; }

/** Latitude/longitude to absolute world pixels at a zoom level. */
export function project({ latitude, longitude }: LatLng, zoom: number) {
  const size = worldSize(zoom);
  const lat = Math.max(-85.05112878, Math.min(85.05112878, latitude));
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * size,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  };
}

export function unproject(x: number, y: number, zoom: number): LatLng {
  const size = worldSize(zoom);
  const n = Math.PI - (2 * Math.PI * y) / size;
  return { longitude: (x / size) * 360 - 180, latitude: (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))) };
}

export function metresPerPixel(latitude: number, zoom: number) {
  return (156543.03392 * Math.cos((latitude * Math.PI) / 180)) / 2 ** zoom;
}

/** Tiles covering a viewport centred on `centre` (world pixels). */
export function visibleTiles(centre: { x: number; y: number }, width: number, height: number, zoom: number) {
  const max = 2 ** zoom;
  const left = centre.x - width / 2, top = centre.y - height / 2;
  const tiles: { x: number; y: number; z: number; left: number; top: number }[] = [];
  for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + height) / TILE); ty++) {
    if (ty < 0 || ty >= max) continue;
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + width) / TILE); tx++) {
      tiles.push({ x: ((tx % max) + max) % max, y: ty, z: zoom, left: tx * TILE - left, top: ty * TILE - top });
    }
  }
  return tiles;
}

export function distanceMetres(a: LatLng, b: LatLng) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude), dLon = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

export const REVEAL_RADIUS_M = 250;
export const CITY_RADIUS_M = 5000;
const CELL_M = 100;

/**
 * Share of a city disc (5 km around its centre) within 250 m of a saved
 * memory, sampled on a 100 m grid. Returns a whole percentage.
 */
export function uncoveredPercent(centre: LatLng, points: LatLng[], cityRadius = CITY_RADIUS_M, reveal = REVEAL_RADIUS_M) {
  const near = points.filter(p => distanceMetres(centre, p) <= cityRadius + reveal);
  if (!near.length) return 0;
  const dLat = CELL_M / 111320;
  const dLon = CELL_M / (111320 * Math.cos((centre.latitude * Math.PI) / 180));
  const steps = Math.ceil(cityRadius / CELL_M);
  let total = 0, revealed = 0;
  for (let i = -steps; i <= steps; i++) {
    for (let j = -steps; j <= steps; j++) {
      const cell = { latitude: centre.latitude + i * dLat, longitude: centre.longitude + j * dLon };
      if (distanceMetres(centre, cell) > cityRadius) continue;
      total++;
      if (near.some(p => distanceMetres(cell, p) <= reveal)) revealed++;
    }
  }
  const percent = (revealed / total) * 100;
  return percent > 0 && percent < 1 ? 1 : Math.round(percent);
}
