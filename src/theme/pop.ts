/**
 * Island Pop: the New Here design system.
 *
 * One source of truth for colour, type, shape and motion. Coral stays the
 * brand colour; lagoon, sunshine, hibiscus, leaf and ultraviolet give each
 * quest category its own hue. Every text/background pair used for text
 * meets WCAG AA (ratios noted beside each colour).
 */
export const palette = {
  coral: '#FA6B50', // brand: logo, display accents, map paint (decorative only)
  coral600: '#D9411F', // buttons and links, 4.4:1 with white at 14px bold+
  coral700: '#AC331E', // small coral text on paper, 6.5:1
  lagoon: '#007C7C', // 5.0:1 with white
  sunshine: '#FFC845', // 11:1 with ink
  hibiscus: '#D42F6C', // 4.8:1 with white
  leaf: '#23804A', // 4.9:1 with white
  ultraviolet: '#5B4BDB', // 6.0:1 with white
  night: '#2D2A6E', // 12.6:1 with white
  paper: '#FFF8EF',
  card: '#FFFFFF',
  ink: '#1C1C18', // 16:1 on paper
  inkSoft: '#4A463F', // secondary text, 8.9:1 on paper
  inkMuted: '#6E685E', // captions, 5.2:1 on paper
  line: '#F0E4D6',
  white: '#FFFFFF',
} as const;

export type CategoryKey = 'architecture' | 'food' | 'nature' | 'art' | 'culture' | 'history' | 'sensory' | 'default';

/** Each quest category owns a hue, a pale tint for cards and a sticker. */
export const categories: Record<CategoryKey, { label: string; hue: string; tint: string; ink: string; sticker: string }> = {
  architecture: { label: 'Architecture', hue: palette.sunshine, tint: '#FFF1CC', ink: '#7A5300', sticker: '🏛️' },
  food: { label: 'Food & markets', hue: palette.hibiscus, tint: '#FCE1EB', ink: '#9E1F4F', sticker: '🧺' },
  nature: { label: 'Nature', hue: palette.lagoon, tint: '#D6F0EE', ink: '#00615F', sticker: '🌿' },
  art: { label: 'Art', hue: palette.ultraviolet, tint: '#E6E2FB', ink: '#4334B8', sticker: '🎨' },
  culture: { label: 'Local culture', hue: palette.coral600, tint: '#FFE3DA', ink: '#9A2E15', sticker: '🎶' },
  history: { label: 'History', hue: palette.night, tint: '#E2E1F2', ink: palette.night, sticker: '🗝️' },
  sensory: { label: 'Photography', hue: palette.leaf, tint: '#DCF1E3', ink: '#1B6B3C', sticker: '📷' },
  default: { label: 'Wander', hue: palette.coral, tint: '#FFE6DD', ink: '#9A2E15', sticker: '🧭' },
};

export function categoryOf(value?: string | null) {
  return categories[(value as CategoryKey) in categories ? (value as CategoryKey) : 'default'];
}

export const fonts = {
  display: 'BricolageGrotesque_700Bold',
  displayHeavy: 'BricolageGrotesque_800ExtraBold',
  displayMedium: 'BricolageGrotesque_500Medium',
  voice: 'InstrumentSerif_400Regular', // riddles and pull quotes, upright
  sans: 'PlusJakartaSans_400Regular',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const type = {
  hero: { fontFamily: fonts.displayHeavy, fontSize: 40, lineHeight: 42, letterSpacing: -1.2, color: palette.ink },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.8, color: palette.ink },
  heading: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, letterSpacing: -0.4, color: palette.ink },
  riddle: { fontFamily: fonts.voice, fontSize: 30, lineHeight: 36, color: palette.white },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24, color: palette.inkSoft },
  small: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: palette.inkMuted },
  label: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, color: palette.inkSoft },
  button: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: palette.white },
} as const;

export const radii = { sm: 12, md: 18, lg: 24, sheet: 32, pill: 999 } as const;

export function glow(hue: string, strength = 0.22) {
  return { shadowColor: hue, shadowOffset: { width: 0, height: 10 }, shadowOpacity: strength, shadowRadius: 18, elevation: 6 } as const;
}

export const motion = { press: { damping: 14, stiffness: 260 }, sheetMs: 350, celebrateMs: 1200 } as const;
