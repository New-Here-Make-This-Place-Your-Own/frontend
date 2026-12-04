import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { FieldPage, FieldButton, FieldNotice, field } from '@/components/FieldUI';
import { GhostMap } from '@/components/GhostMap';
import { getGhostNotes, getMemories } from '@/lib/backend';
import { mapPins, MapPin } from '@/lib/journal';
import { mainAssets } from '@/theme/main-assets';

export function DiscoveryMapScreen() {
  const [pins, setPins] = useState<MapPin[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'memory' | 'ghost'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const revision = useRef(0);
  const load = useCallback(async () => {
    const request = ++revision.current; setLoading(true); setError('');
    try {
      const [own, shared] = await Promise.all([getMemories(), getGhostNotes()]);
      if (request === revision.current) { setPins(mapPins(own.memories, shared.notes)); setSelected(null); }
    } catch (err) { if (request === revision.current) setError(err instanceof Error ? err.message : 'Unable to load the map.'); }
    finally { if (request === revision.current) setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); return () => { revision.current++; }; }, [load]));
  const visible = pins.filter(p => filter === 'all' || p.kind === filter);
  const active = visible.find(p => p.id === selected) || visible[0];
  return <FieldPage title="Discovery map" icon={mainAssets.imgContainer8}>
    <View style={{ gap: 10 }}><Text style={field.title}>See where you’ve been.</Text><Text style={field.body}>Your recent memories and anonymous notes left by other explorers.</Text></View>
    <View style={field.chips}>{(['all', 'memory', 'ghost'] as const).map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: filter === value }} onPress={() => { setFilter(value); setSelected(null); }} style={[field.chip, filter === value && field.chipActive]}><Text style={field.caption}>{value === 'all' ? 'All pins' : value === 'memory' ? 'My memories' : 'Ghost notes'}</Text></Pressable>)}</View>
    <FieldNotice error={error} loading={loading} retry={() => void load()} empty={!loading && !visible.length ? 'No pins here yet. Complete a quest to add your first memory.' : undefined} />
    {active && <>
      <View style={{ borderRadius: 24, overflow: 'hidden' }}><GhostMap key={active.id} onSelect={setSelected} notes={[active, ...visible.filter(p => p.id !== active.id)]} /></View>
      <View style={[field.card, { backgroundColor: '#f8eee4' }]}><Text style={field.eyebrow}>{active.kind === 'memory' ? 'Your memory' : 'Anonymous ghost note'}</Text><Text style={field.italic}>{active.caption || 'A saved moment.'}</Text><Text style={field.caption}>{new Date(active.created_at).toLocaleDateString()}</Text></View>
      <Text style={field.caption}>Select a note to centre the map. Showing up to 50 recent memories and 100 shared notes.</Text>
      {visible.map(pin => <Pressable key={pin.id} accessibilityRole="button" accessibilityState={{ selected: pin.id === active.id }} onPress={() => setSelected(pin.id)} style={[field.card, pin.id === active.id && { borderColor: '#fa6b50' }]}><Text style={field.eyebrow}>{pin.kind === 'memory' ? 'My memory' : 'Ghost note'}</Text><Text numberOfLines={2} style={field.body}>{pin.caption || 'A saved moment.'}</Text></Pressable>)}
    </>}
    <FieldButton label="Refresh map" secondary busy={loading} onPress={() => void load()} />
  </FieldPage>;
}

