import { fonts, palette } from './pop';

/** Entry (auth and onboarding) aliases onto Soft Glow. */
export const entry = {
  colors: {
    paper: palette.paper, ink: palette.ink, muted: palette.inkSoft, subtle: palette.inkMuted,
    coral: palette.coral600, brand: palette.coral, rust: palette.coral700, line: palette.line, card: palette.card,
    faint: palette.mist, placeholder: '#8E8AA3', white: palette.white,
  },
  fonts: {
    serif: fonts.display, voice: fonts.voice,
    sans: fonts.sans, semibold: fonts.semibold, bold: fonts.bold,
  },
  gradient: [palette.violet, '#A07BFF'] as const,
} as const;
