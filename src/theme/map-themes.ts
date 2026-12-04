import { palette } from './pop';

/**
 * Fog-of-war map themes. Tiles come from CARTO basemaps (OpenStreetMap data);
 * keep the attribution visible wherever a map is shown.
 */
export type MapTheme = {
  id: string;
  name: string;
  description: string;
  premium: boolean;
  tiles: string; // CARTO style path
  fog: string; // fog colour
  fogOpacity: number;
  paint: 'category' | string; // reveal paint, either the memory's category hue or one colour
  paintOpacity: number;
  ghost: string;
  pin: string;
  swatch: readonly [string, string];
  grid?: string; // optional blueprint grid colour drawn over the fog
};

export const mapThemes: MapTheme[] = [
  { id: 'paper', name: 'Paper', description: 'Warm cream fog with colour where you have been.', premium: false,
    tiles: 'rastertiles/voyager', fog: '#FFF3E2', fogOpacity: 0.9, paint: 'category', paintOpacity: 0.22,
    ghost: palette.ultraviolet, pin: palette.coral600, swatch: ['#FFF3E2', palette.coral] },
  { id: 'lagoon', name: 'Lagoon', description: 'Sea-glass mist that clears to bright streets.', premium: false,
    tiles: 'rastertiles/voyager', fog: '#BFE6E2', fogOpacity: 0.88, paint: palette.lagoon, paintOpacity: 0.18,
    ghost: palette.hibiscus, pin: palette.lagoon, swatch: ['#BFE6E2', palette.lagoon] },
  { id: 'night-market', name: 'Night market', description: 'A dark city lit up in neon wherever you wandered.', premium: true,
    tiles: 'dark_all', fog: '#14123A', fogOpacity: 0.9, paint: palette.hibiscus, paintOpacity: 0.32,
    ghost: palette.sunshine, pin: palette.sunshine, swatch: ['#14123A', palette.hibiscus] },
  { id: 'sunset', name: 'Golden hour', description: 'Sunset haze, with every memory painted gold.', premium: true,
    tiles: 'rastertiles/voyager', fog: '#FFB38A', fogOpacity: 0.82, paint: palette.sunshine, paintOpacity: 0.35,
    ghost: palette.night, pin: palette.coral700, swatch: ['#FFB38A', palette.sunshine] },
  { id: 'blueprint', name: 'Blueprint', description: 'Drafting-paper blue with a fine grid until you explore.', premium: true,
    tiles: 'light_all', fog: '#2F3E9E', fogOpacity: 0.86, paint: '#FFFFFF', paintOpacity: 0.18,
    ghost: palette.sunshine, pin: '#FFFFFF', swatch: ['#2F3E9E', '#FFFFFF'], grid: 'rgba(255,255,255,0.18)' },
];

export const defaultMapTheme = mapThemes[0];
export function findMapTheme(id?: string | null) { return mapThemes.find(t => t.id === id) ?? defaultMapTheme; }
export function tileUrl(theme: MapTheme, z: number, x: number, y: number) {
  const sub = 'abcd'[(x + y) % 4];
  return `https://${sub}.basemaps.cartocdn.com/${theme.tiles}/${z}/${x}/${y}@2x.png`;
}
