import { describe, expect, it, jest } from '@jest/globals';
import { isPremiumUser } from '@/providers/entitlements-provider';
import { findMapTheme, mapThemes } from '@/theme/map-themes';
import { baseStyle } from '@/lib/map-style';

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
    expect(findMapTheme('missing').id).toBe('mist');
  });

  it('points every mood at the OpenFreeMap vector tiles', () => {
    expect(baseStyle(findMapTheme('night')).sources.openmaptiles).toMatchObject({ type: 'vector', url: 'https://tiles.openfreemap.org/planet' });
  });
});
