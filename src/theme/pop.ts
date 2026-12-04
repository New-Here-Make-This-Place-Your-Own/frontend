/**
 * Soft Glow: the New Here design system.
 *
 * Light and airy: a cloud-white base, near-black ink for primary actions,
 * electric violet as the brand accent, and a soft pastel tile for every
 * quest category. Personality comes from the pulsing atlas, tilted cards
 * and highlighted words, not from heavy colour. Every text/background pair
 * used for text meets WCAG AA (ratios noted beside each colour).
 *
 * The legacy key names (coral, hibiscus, …) are kept so older screens keep
 * compiling; they now point at Soft Glow values.
 */
export const palette = {
  violet: '#6A4DFF', // brand accent, 4.9:1 with white
  violet600: '#5B3FE0', // links and violet buttons, 6.1:1 with white
  violet700: '#4B2FD9', // small violet text on white, 7.3:1
  violetSoft: '#EFEBFF',
  peach: '#FF9A6B', // decorative glow only
  mint: '#5FD9A5', // decorative glow only
  sky: '#7CC4FF', // decorative glow only
  lemon: '#FFE38A',
  mist: '#F2F1F7',

  coral: '#6A4DFF', // legacy alias: brand
  coral600: '#5B3FE0', // legacy alias: buttons and links
  coral700: '#4B2FD9', // legacy alias: small accent text
  lagoon: '#157A47', // 5.4:1 with white
  sunshine: '#FFD45C', // 13:1 with ink
  hibiscus: '#FF7A45', // decorative
  leaf: '#157A47', // 5.4:1 with white
  ultraviolet: '#6A4DFF',
  night: '#0F0E17',

  paper: '#FAFAFD',
  card: '#FFFFFF',
  ink: '#0F0E17', // 18:1 on paper
  inkSoft: '#3F3B52', // secondary text, 10:1 on paper
  inkMuted: '#6B6880', // captions, 5.3:1 on paper
  line: '#ECEAF3',
  white: '#FFFFFF',
} as const;

export type CategoryKey = 'architecture' | 'food' | 'nature' | 'art' | 'culture' | 'history' | 'sensory' | 'default';

type Category = { label: string; hue: string; tint: string; tile: readonly [string, string]; ink: string };

/** Each quest category owns a pastel tile, a deeper ink for text on it, and a hue for pins and glows. */
export const categories: Record<CategoryKey, Category> = {
  architecture: { label: 'Architecture', hue: '#6A4DFF', tint: '#EFEBFF', tile: ['#EFEBFF', '#D3C8FF'], ink: '#4B2FD9' },
  food: { label: 'Food & markets', hue: '#FF7A45', tint: '#FFEDE4', tile: ['#FFEDE4', '#FFC9B2'], ink: '#A8360A' },
  nature: { label: 'Nature', hue: '#2FBF7A', tint: '#E3F9EE', tile: ['#E3F9EE', '#BDEFD5'], ink: '#146C40' },
  art: { label: 'Art', hue: '#FF5FA2', tint: '#FFE8F2', tile: ['#FFE8F2', '#FFC2DC'], ink: '#A3155A' },
  culture: { label: 'Local culture', hue: '#F5B400', tint: '#FFF6C8', tile: ['#FFF6C8', '#FFE38A'], ink: '#6E5200' },
  history: { label: 'History', hue: '#B08A4A', tint: '#F4EFE6', tile: ['#F4EFE6', '#E5D8C0'], ink: '#634816' },
  sensory: { label: 'Photography', hue: '#3B8CFF', tint: '#E6F2FF', tile: ['#E6F2FF', '#C4E0FF'], ink: '#1A57B5' },
  default: { label: 'Wander', hue: '#6A4DFF', tint: '#EFEBFF', tile: ['#EFEBFF', '#DDF5EA'], ink: '#4B2FD9' },
};

export function categoryKey(value?: string | null): CategoryKey {
  return value && value in categories ? (value as CategoryKey) : 'default';
}
export function categoryOf(value?: string | null) {
  return categories[categoryKey(value)];
}

export const fonts = {
  display: 'PlusJakartaSans_800ExtraBold',
  displayHeavy: 'PlusJakartaSans_800ExtraBold',
  displayMedium: 'PlusJakartaSans_500Medium',
  voice: 'PlusJakartaSans_600SemiBold', // riddles, upright
  sans: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  heavy: 'PlusJakartaSans_800ExtraBold',
} as const;

export const type = {
  hero: { fontFamily: fonts.heavy, fontSize: 36, lineHeight: 42, letterSpacing: -1.1, color: palette.ink },
  title: { fontFamily: fonts.heavy, fontSize: 30, lineHeight: 36, letterSpacing: -0.9, color: palette.ink },
  heading: { fontFamily: fonts.heavy, fontSize: 20, lineHeight: 26, letterSpacing: -0.3, color: palette.ink },
  riddle: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 26, letterSpacing: -0.2, color: palette.ink },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: palette.inkSoft },
  small: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: palette.inkMuted },
  label: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, letterSpacing: 0.1, color: palette.inkSoft },
  button: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: palette.white },
} as const;

/** The two-tone headline: a soft grey lead-in followed by a heavy ink finish. */
export const lead = { fontFamily: fonts.medium, color: palette.inkMuted } as const;

export const radii = { sm: 14, md: 20, lg: 28, sheet: 32, pill: 999 } as const;

/** A soft, neutral lift. The hue tints the shadow on iOS. */
export function glow(hue: string = palette.ink, strength = 0.08) {
  return { shadowColor: hue, shadowOffset: { width: 0, height: 10 }, shadowOpacity: strength, shadowRadius: 22, elevation: 4 } as const;
}

export const motion = {
  press: { damping: 14, stiffness: 260 },
  flip: { damping: 13, stiffness: 120, mass: 0.9 },
  enter: { duration: 600, stagger: 120, rise: 18 },
  sheetMs: 350,
  celebrateMs: 1200,
} as const;
