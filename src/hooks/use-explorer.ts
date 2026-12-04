import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { City, getCity, getGhostNotes, getMemories, GhostNote, Memory } from '@/lib/backend';
import { LatLng, uncoveredPercent } from '@/lib/fog';
import { weeksExplored } from '@/lib/streak';
import { useProfile } from '@/providers/profile-provider';

export type Explorer = {
  city: City | null; centre: LatLng | null; memories: Memory[]; ghosts: GhostNote[];
  percent: number; streak: ReturnType<typeof weeksExplored>; loading: boolean; error: string; reload: () => Promise<void>;
};

/** Memories, city centre, "% uncovered" and the weekly streak, refreshed on focus. */
export function useExplorer({ withGhosts = false } = {}): Explorer {
  const { profile } = useProfile();
  const cityId = profile?.city_id;
  const [city, setCity] = useState<City | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [ghosts, setGhosts] = useState<GhostNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const revision = useRef(0);
  const reload = useCallback(async () => {
    const request = ++revision.current;
    setLoading(true); setError('');
    try {
      const [own, shared, place] = await Promise.all([
        getMemories(0, 100),
        withGhosts ? getGhostNotes() : Promise.resolve({ notes: [] as GhostNote[] }),
        cityId ? getCity(cityId).catch(() => null) : Promise.resolve(null),
      ]);
      if (request !== revision.current) return;
      setMemories(own.memories); setGhosts(shared.notes); setCity(place);
    } catch (err) { if (request === revision.current) setError(err instanceof Error ? err.message : 'Unable to load your map.'); }
    finally { if (request === revision.current) setLoading(false); }
  }, [cityId, withGhosts]);
  useFocusEffect(useCallback(() => { void reload(); return () => { revision.current++; }; }, [reload]));

  const valid = memories.filter(m => Number.isFinite(m.latitude) && Number.isFinite(m.longitude));
  const centre: LatLng | null = city?.latitude != null && city.longitude != null
    ? { latitude: city.latitude, longitude: city.longitude }
    : valid.length ? { latitude: valid.reduce((s, m) => s + m.latitude, 0) / valid.length, longitude: valid.reduce((s, m) => s + m.longitude, 0) / valid.length } : null;
  return {
    city, centre, memories, ghosts, loading, error, reload,
    percent: centre ? uncoveredPercent(centre, valid) : 0,
    streak: weeksExplored(memories.map(m => m.created_at)),
  };
}
