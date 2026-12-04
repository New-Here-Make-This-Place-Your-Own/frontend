import { palette } from './pop';

/**
 * Map moods. Each one has its own MapLibre style in lib/map-style.ts that
 * redraws the vector map (OpenStreetMap data via OpenFreeMap); these fields
 * cover the pins and the little previews in the theme picker. Keep the
 * attribution visible wherever a map is shown.
 */
export type MapTheme = {
  id: string;
  name: string;
  description: string;
  premium: boolean;
  fog: string; // fog colour, also the preview background
  paint: 'category' | string; // reveal paint, either the memory's category hue or one colour
  ghost: string;
  pin: string;
  swatch: readonly [string, string];
  grid?: string; // blueprint grid colour in the preview
};

export const mapThemes: MapTheme[] = [
  { id: 'mist', name: 'Mist', description: 'Clean lilac streets under a bright morning haze.', premium: false,
    fog: '#FBFAFF', paint: 'category',
    ghost: palette.violet, pin: palette.violet, swatch: ['#FBFAFF', '#D3C8FF'] },
  { id: 'night', name: 'Night', description: 'Streetlights, lit windows and a moonlit sea under smoky, starry fog.', premium: false,
    fog: '#0F0E17', paint: 'category',
    ghost: '#C9BDFF', pin: palette.mint, swatch: ['#17122E', palette.mint] },
  { id: 'sorbet', name: 'Sorbet', description: 'A pastel toy town of 2.5D blocks and lollipop trees under candy-floss fog.', premium: true,
    fog: '#FFE3EE', paint: palette.peach,
    ghost: palette.violet, pin: '#FF5FA2', swatch: ['#FFE3EE', palette.peach] },
  { id: 'blueprint', name: 'Blueprint', description: 'An architect’s plan with hatched buildings and numbered landmarks under tracing paper.', premium: true,
    fog: '#2448B8', paint: '#FFFFFF',
    ghost: palette.sunshine, pin: '#FFFFFF', swatch: ['#2448B8', '#FFFFFF'], grid: 'rgba(255,255,255,0.16)' },
  { id: 'neon', name: 'Neon Tide', description: 'Glowing roads, wireframe towers and hologram landmarks under dark static.', premium: true,
    fog: '#06060B', paint: '#FF2BD6',
    ghost: '#00F0FF', pin: '#00F0FF', swatch: ['#06060B', '#FF2BD6'] },
  { id: 'jungle', name: 'Jungle', description: 'An explorer’s field map with trails, canopy and inked stamps under rainforest mist.', premium: true,
    fog: '#E5F3DA', paint: palette.mint,
    ghost: palette.violet, pin: '#146C40', swatch: ['#E5F3DA', palette.mint] },
];

export const defaultMapTheme = mapThemes[0];
export function findMapTheme(id?: string | null) { return mapThemes.find(t => t.id === id) ?? defaultMapTheme; }
