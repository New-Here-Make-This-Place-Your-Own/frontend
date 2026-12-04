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
  { id: 'mist', name: 'Mist', description: 'Soft white mist that clears to colour wherever you have been.', premium: false,
    tiles: 'rastertiles/voyager', fog: '#FBFAFF', fogOpacity: 0.9, paint: 'category', paintOpacity: 0.28,
    ghost: palette.violet, pin: palette.violet, swatch: ['#FBFAFF', '#D3C8FF'] },
  { id: 'night', name: 'Night', description: 'An inky city that glows mint and violet where you wandered.', premium: false,
    tiles: 'dark_all', fog: '#0F0E17', fogOpacity: 0.88, paint: 'category', paintOpacity: 0.34,
    ghost: '#C9BDFF', pin: palette.mint, swatch: ['#17122E', palette.mint] },
  { id: 'sorbet', name: 'Sorbet', description: 'Strawberry haze with peach and lemon where you explored.', premium: true,
    tiles: 'rastertiles/voyager', fog: '#FFE3EE', fogOpacity: 0.86, paint: palette.peach, paintOpacity: 0.32,
    ghost: palette.violet, pin: '#FF5FA2', swatch: ['#FFE3EE', palette.peach] },
  { id: 'blueprint', name: 'Blueprint', description: 'Drafting blue with a fine grid until you explore.', premium: true,
    tiles: 'light_all', fog: '#2448B8', fogOpacity: 0.86, paint: '#FFFFFF', paintOpacity: 0.2,
    ghost: palette.sunshine, pin: '#FFFFFF', swatch: ['#2448B8', '#FFFFFF'], grid: 'rgba(255,255,255,0.16)' },
  { id: 'neon', name: 'Neon Tide', description: 'Midnight streets lit in magenta and cyan.', premium: true,
    tiles: 'dark_all', fog: '#06060B', fogOpacity: 0.9, paint: '#FF2BD6', paintOpacity: 0.34,
    ghost: '#00F0FF', pin: '#00F0FF', swatch: ['#06060B', '#FF2BD6'] },
  { id: 'jungle', name: 'Jungle', description: 'Leafy green mist that opens onto bright clearings.', premium: true,
    tiles: 'rastertiles/voyager', fog: '#E5F3DA', fogOpacity: 0.88, paint: palette.mint, paintOpacity: 0.34,
    ghost: palette.violet, pin: '#146C40', swatch: ['#E5F3DA', palette.mint] },
];

export const defaultMapTheme = mapThemes[0];
export function findMapTheme(id?: string | null) { return mapThemes.find(t => t.id === id) ?? defaultMapTheme; }
export function tileUrl(theme: MapTheme, z: number, x: number, y: number) {
  const sub = 'abcd'[(x + y) % 4];
  return `https://${sub}.basemaps.cartocdn.com/${theme.tiles}/${z}/${x}/${y}@2x.png`;
}
