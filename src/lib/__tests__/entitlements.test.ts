import { describe, expect, it, jest } from '@jest/globals';
import { isPremiumUser } from '@/providers/entitlements-provider';
import { findMapTheme, mapThemes, tileUrl } from '@/theme/map-themes';

jest.mock('@/lib/supabase', () => ({ supabase: { auth: {} } }));

describe('premium map themes', () => {
  it('only treats the service-set premium plan as premium', () => {
    expect(isPremiumUser({ plan: 'premium' })).toBe(true);
    expect(isPremiumUser({ plan: 'free' })).toBe(false);
    expect(isPremiumUser(undefined)).toBe(false);
  });

  it('offers free and premium themes and falls back to the default', () => {
    expect(mapThemes.some(t => !t.premium)).toBe(true);
    expect(mapThemes.some(t => t.premium)).toBe(true);
    expect(findMapTheme('missing').id).toBe('paper');
  });

  it('builds CARTO tile URLs', () => {
    expect(tileUrl(findMapTheme('night-market'), 14, 10, 11)).toMatch(/^https:\/\/[a-d]\.basemaps\.cartocdn\.com\/dark_all\/14\/10\/11@2x\.png$/);
  });
});
