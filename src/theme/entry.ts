import { fonts, palette } from './pop';

/** Entry (auth and onboarding) aliases onto Island Pop. */
export const entry = {
  colors: {
    paper: palette.paper, ink: palette.ink, muted: palette.inkSoft, subtle: palette.inkMuted,
    coral: palette.coral600, brand: palette.coral, rust: palette.coral700, line: palette.line, card: palette.card,
    faint: '#F6EEE3', placeholder: '#9C958A', white: palette.white,
  },
  fonts: {
    serif: fonts.display, voice: fonts.voice,
    sans: fonts.sans, semibold: fonts.semibold, bold: fonts.bold,
  },
  gradient: [palette.coral, palette.hibiscus] as const,
} as const;
