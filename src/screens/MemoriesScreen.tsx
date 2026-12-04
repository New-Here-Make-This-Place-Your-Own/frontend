import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Image, Linking, Text, View } from 'react-native';
import { FieldPage, FieldButton, FieldNotice, field } from '@/components/FieldUI';
import { getMemories, Memory } from '@/lib/backend';
import { supabase } from '@/lib/supabase';
import { monthGroups } from '@/lib/journal';
import { mainAssets } from '@/theme/main-assets';

type DisplayMemory = Memory & { photoUrl?: string };
export function MemoriesScreen() {
  const [items, setItems] = useState<DisplayMemory[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const revision = useRef(0);
  const load = useCallback(async (offset = 0) => {
    const request = ++revision.current;
    setLoading(true); setError('');
    try {
      const rows = await Promise.all((await getMemories(offset)).memories.map(async memory => {
        const { data } = await supabase.storage.from('quest-photos').createSignedUrl(memory.photo_path, 3600);
        return { ...memory, photoUrl: data?.signedUrl };
      }));
      if (request !== revision.current) return;
      setItems(previous => offset ? [...previous, ...rows.filter(r => !previous.some(p => p.id === r.id))] : rows);
      setMore(rows.length === 50);
    } catch (err) { if (request === revision.current) setError(err instanceof Error ? err.message : 'Unable to load memories.'); }
    finally { if (request === revision.current) setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); return () => { revision.current++; }; }, [load]));
  return <FieldPage title="Memories" icon={mainAssets.imgContainer9} action={<FieldButton label="Refresh" secondary busy={loading} onPress={() => void load()} />}>
    <View style={{ gap: 10 }}><Text style={field.title}>Your days, collected.</Text><Text style={field.body}>Photos and notes from the quests you completed.</Text></View>
    <FieldNotice error={error} loading={loading && !items.length} retry={() => void load()} empty={!loading && !items.length ? 'Complete a quest to save your first memory.' : undefined} />
    {monthGroups(items).map(group => <View key={group.key} style={{ gap: 18 }}>
      <Text style={field.heading}>{group.label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{group.items.map((item, index) => <View key={item.id} style={[field.card, { width: index === 0 ? '100%' : '48%', flexGrow: 1, padding: 10, gap: 12 }]}>
        {item.photoUrl ? <Image accessibilityLabel="Your quest photo" source={{ uri: item.photoUrl }} style={{ width: '100%', aspectRatio: index === 0 ? 1.3 : .9, borderRadius: 12 }} /> : <View style={{ padding: 24, backgroundColor: '#f2e9df', borderRadius: 12 }}><Text style={field.caption}>Photo unavailable</Text></View>}
        <View style={{ padding: 4, gap: 10 }}><Text style={field.eyebrow}>{new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>
          {!!item.caption && <Text style={index === 0 ? field.italic : field.body}>{item.caption}</Text>}
          <Text style={field.caption}>{item.is_ghost ? 'Note shared · photo private' : 'Private memory'}</Text>
          <FieldButton label="View location" secondary onPress={() => void Linking.openURL(`https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=16/${item.latitude}/${item.longitude}`)} />
        </View>
      </View>)}</View>
    </View>)}
    {more && <FieldButton label="Older memories" busy={loading} onPress={() => void load(items.length)} />}
  </FieldPage>;
}
