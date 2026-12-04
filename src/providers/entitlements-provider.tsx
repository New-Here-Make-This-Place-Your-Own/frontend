import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './auth-provider';
import { getPreference, setPreference } from '@/lib/preferences';
import { defaultMapTheme, findMapTheme, MapTheme } from '@/theme/map-themes';

/**
 * Premium is read from Supabase `app_metadata.plan === "premium"`. Only the
 * service role can write app_metadata, so users cannot grant it to themselves.
 * Hook a purchase provider (for example RevenueCat) to set it.
 */
export function isPremiumUser(appMetadata: Record<string, unknown> | undefined) {
  return appMetadata?.plan === 'premium';
}

type Value = { premium: boolean; mapTheme: MapTheme; chooseMapTheme: (theme: MapTheme) => boolean };
const Context = createContext<Value>({ premium: false, mapTheme: defaultMapTheme, chooseMapTheme: () => false });
const KEY = 'newhere.mapTheme';

export function EntitlementsProvider({ children }: PropsWithChildren) {
  const { session } = useAuth();
  const premium = isPremiumUser(session?.user.app_metadata);
  const [saved, setSaved] = useState<MapTheme>(defaultMapTheme);
  useEffect(() => { void getPreference(KEY).then(id => setSaved(findMapTheme(id))).catch(() => {}); }, []);
  const chooseMapTheme = useCallback((theme: MapTheme) => {
    if (theme.premium && !premium) return false;
    setSaved(theme); void setPreference(KEY, theme.id).catch(() => {});
    return true;
  }, [premium]);
  // A saved premium theme falls back to the default if the plan lapses.
  const mapTheme = saved.premium && !premium ? defaultMapTheme : saved;
  const value = useMemo(() => ({ premium, mapTheme, chooseMapTheme }), [premium, mapTheme, chooseMapTheme]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useEntitlements() { return useContext(Context); }
