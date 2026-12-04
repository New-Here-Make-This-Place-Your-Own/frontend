import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ghost, MapPin, X } from 'lucide-react-native';
import { FieldPage, FieldButton, FieldNotice, Squish } from '@/components/FieldUI';
import { CategorySticker } from '@/components/Stickers';
import { getMemories, Memory } from '@/lib/backend';
import { supabase } from '@/lib/supabase';
import { monthGroups } from '@/lib/journal';
import { categoryOf, palette, radii, type } from '@/theme/pop';

type DisplayMemory = Memory & { photoUrl?: string };
const TILTS = ['-1.5deg', '1deg', '-0.5deg', '1.5deg'];

export function MemoriesScreen() {
  const [items, setItems] = useState<DisplayMemory[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState<DisplayMemory | null>(null);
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

  return <FieldPage title="Memories">
    <Text style={[type.body, { marginTop: -12 }]}>Every place you found, as a postcard.</Text>
    <FieldNotice error={error} loading={loading && !items.length} retry={() => void load()} empty={!loading && !items.length ? 'Finish a quest to save your first postcard.' : undefined} />
    {monthGroups(items).map(group => <View key={group.key} style={{ gap: 14 }}>
      <Text style={type.heading}>{group.label}</Text>
      <View style={styles.columns}>{[0, 1].map(column => <View key={column} style={styles.column}>
        {group.items.filter((_, i) => i % 2 === column).map((item, i) => <Squish key={item.id} label={item.caption || 'Open memory'} onPress={() => setOpen(item)} style={[styles.postcard, { transform: [{ rotate: TILTS[(i * 2 + column) % TILTS.length] }] }]}>
          {item.photoUrl ? <Image source={{ uri: item.photoUrl }} style={[styles.photo, { aspectRatio: (i + column) % 3 === 0 ? 0.8 : 1 }]} contentFit="cover" accessibilityLabel="Your quest photo" />
            : <View style={[styles.photo, styles.missing, { backgroundColor: categoryOf(item.category).tint }]}><CategorySticker category={item.category} size={40} /></View>}
          <View style={styles.meta}>
            {!!item.caption && <Text numberOfLines={3} style={[type.small, { color: palette.ink }]}>{item.caption}</Text>}
            <View style={styles.row}><Text style={[type.label, { fontSize: 11, color: palette.inkMuted }]}>{new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>{item.is_ghost && <Ghost size={14} color={palette.ultraviolet} />}</View>
          </View>
        </Squish>)}
      </View>)}</View>
    </View>)}
    {more && <FieldButton label="Older memories" secondary busy={loading} onPress={() => void load(items.length)} />}
    {open && <MemoryDetail memory={open} onClose={() => setOpen(null)} />}
  </FieldPage>;
}

function MemoryDetail({ memory, onClose }: { memory: DisplayMemory; onClose: () => void }) {
  const tone = categoryOf(memory.category);
  return <Modal visible animationType="slide" onRequestClose={onClose}>
    <ScrollView style={{ backgroundColor: tone.tint }} contentContainerStyle={styles.detail}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}><X size={20} color={palette.ink} /></Pressable>
      <View style={styles.bigCard}>
        {memory.photoUrl && <Image source={{ uri: memory.photoUrl }} style={{ width: '100%', aspectRatio: 4 / 5, borderRadius: 10 }} contentFit="cover" accessibilityLabel="Your quest photo" />}
        <View style={{ gap: 8, padding: 6, paddingTop: 14 }}>
          <Text style={type.heading}>{memory.caption || memory.prompt || 'A saved moment'}</Text>
          {!!memory.caption && !!memory.prompt && <Text style={type.small}>{memory.prompt}</Text>}
          <Text style={[type.label, { color: tone.ink }]}>{new Date(memory.created_at).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{memory.is_ghost ? ' · Shared as a Ghost Note' : ' · Private'}</Text>
        </View>
      </View>
      <FieldButton label="Open in maps" secondary icon={<MapPin size={18} color={palette.ink} />} onPress={() => void Linking.openURL(`https://www.openstreetmap.org/?mlat=${memory.latitude}&mlon=${memory.longitude}#map=17/${memory.latitude}/${memory.longitude}`)} />
    </ScrollView>
  </Modal>;
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  column: { flex: 1, gap: 14 },
  postcard: { backgroundColor: palette.white, borderRadius: radii.md, padding: 8, paddingBottom: 10, shadowColor: '#8A5A2B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 3 },
  photo: { width: '100%', borderRadius: 10 },
  missing: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  meta: { gap: 6, paddingTop: 8, paddingHorizontal: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detail: { padding: 20, paddingTop: 56, gap: 20, maxWidth: 520, width: '100%', alignSelf: 'center' },
  close: { position: 'absolute', top: 12, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  bigCard: { backgroundColor: palette.white, borderRadius: radii.md, padding: 12, transform: [{ rotate: '-1deg' }] },
});
