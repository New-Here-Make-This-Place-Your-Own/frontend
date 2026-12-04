import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { Ghost, MapPin, X } from 'lucide-react-native';
import { FieldPage, FieldButton, FieldNotice, Squish } from '@/components/FieldUI';
import { CategorySticker } from '@/components/Stickers';
import { FilterChips, Rise, TwoTone } from '@/components/Glow';
import { CompleteQuestModal } from '@/components/CompleteQuestModal';
import { CompletionTarget, getMemories, getPastQuests, Memory, PastQuest } from '@/lib/backend';
import { supabase } from '@/lib/supabase';
import { monthGroups } from '@/lib/journal';
import { categoryOf, fonts, glow, palette, radii, type } from '@/theme/pop';

type DisplayMemory = Memory & { photoUrl?: string };
type Filter = 'all' | 'finds' | 'ghost' | 'missed';
const FILTERS = [['all', 'All'], ['finds', 'Finds'], ['ghost', 'Ghost Notes'], ['missed', 'Missed']] as const;
const RATIOS = [0.72, 0.95, 0.82, 1.05];

/** The Journal: every find as a photo card, Ghost Notes you left, and quests you missed but can still finish. */
export function MemoriesScreen() {
  const [items, setItems] = useState<DisplayMemory[]>([]);
  const [past, setPast] = useState<PastQuest[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState<DisplayMemory | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [target, setTarget] = useState<CompletionTarget | null>(null);
  const revision = useRef(0);
  const load = useCallback(async (offset = 0) => {
    const request = ++revision.current;
    setLoading(true); setError('');
    try {
      const [own, missed] = await Promise.all([
        getMemories(offset),
        offset ? Promise.resolve(null) : getPastQuests(0).catch(() => null),
      ]);
      const rows = await Promise.all(own.memories.map(async memory => {
        const { data } = await supabase.storage.from('quest-photos').createSignedUrl(memory.photo_path, 3600);
        return { ...memory, photoUrl: data?.signedUrl };
      }));
      if (request !== revision.current) return;
      setItems(previous => offset ? [...previous, ...rows.filter(r => !previous.some(p => p.id === r.id))] : rows);
      if (missed) setPast(missed.quests);
      setMore(rows.length === 50);
    } catch (err) { if (request === revision.current) setError(err instanceof Error ? err.message : 'Unable to load your journal.'); }
    finally { if (request === revision.current) setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); return () => { revision.current++; }; }, [load]));

  const missed = past.filter(q => q.status !== 'completed');
  const solved = past.filter(q => q.kind === 'curator' && q.status === 'completed');
  const shown = filter === 'ghost' ? items.filter(i => i.is_ghost) : filter === 'missed' ? [] : items;
  const missedShown = filter === 'missed' ? missed : filter === 'all' ? missed.slice(0, 2) : [];
  const empty = !loading && !error && !shown.length && !missedShown.length;

  return <FieldPage title={<TwoTone lead="Your" strong="journal" size={30} />}>
    <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
    <FieldNotice error={error} loading={loading && !items.length && !past.length} retry={() => void load()}
      empty={empty ? filter === 'missed' ? 'Nothing missed. Every quest you were given is done.' : filter === 'ghost' ? 'No Ghost Notes yet. Choose “Ghost Note” when you save a find to leave one.' : 'Finish a quest to add your first page.' : undefined} />

    {missedShown.map((quest, i) => {
      const riddle = quest.kind === 'curator';
      const tone = riddle ? { tile: ['#FFF6C8', '#FFE38A'] as const, ink: '#6E5200', label: 'Curator Quest' } : categoryOf(quest.category);
      return <Rise key={quest.id} index={i}>
        <LinearGradient colors={riddle ? tone.tile : ['#E6F2FF', '#C9E2FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.missed}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[type.label, { color: riddle ? tone.ink : '#1A57B5' }]}>{tone.label} · missed on {new Date(quest.issued_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</Text>
            <Text style={[type.body, { color: palette.ink, fontFamily: fonts.bold }]} numberOfLines={3}>{quest.prompt}</Text>
          </View>
          <Squish label={`Do it now: ${quest.prompt}`} onPress={() => setTarget({ id: quest.id, kind: quest.kind, prompt: quest.prompt, category: quest.category })} style={styles.doIt}>
            <Text style={[type.label, { color: palette.white, fontSize: 13 }]}>Do it</Text>
          </Squish>
        </LinearGradient>
      </Rise>;
    })}
    {filter === 'missed' && solved.length > 0 && <Text style={type.small}>{solved.length} Curator {solved.length === 1 ? 'Quest' : 'Quests'} solved so far.</Text>}

    {monthGroups(shown).map(group => <View key={group.key} style={{ gap: 12 }}>
      <Text style={[type.label, { color: palette.inkMuted, fontSize: 14 }]}>{group.label}</Text>
      <View style={styles.columns}>{[0, 1].map(column => <View key={column} style={styles.column}>
        {group.items.filter((_, i) => i % 2 === column).map((item, i) => {
          const tone = categoryOf(item.category);
          return <Rise key={item.id} index={i * 2 + column}>
            <Squish label={item.caption || item.prompt || 'Open this find'} onPress={() => setOpen(item)} style={styles.card}>
              {item.photoUrl ? <Image source={{ uri: item.photoUrl }} style={[styles.photo, { aspectRatio: RATIOS[(i * 2 + column) % RATIOS.length] }]} contentFit="cover" transition={250} accessibilityLabel="Your quest photo" />
                : <LinearGradient colors={tone.tile} style={[styles.photo, styles.missing]}><CategorySticker category={item.category} size={48} /></LinearGradient>}
              <View style={styles.label}>
                <Text numberOfLines={2} style={[type.label, { color: palette.ink, fontSize: 13 }]}>{item.caption || item.prompt || 'A saved moment'}</Text>
                <View style={styles.row}>
                  <Text style={[type.label, { fontSize: 11, color: tone.ink }]} numberOfLines={1}>{tone.label} · {new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>
                  {item.is_ghost && <Ghost size={14} color={palette.violet600} />}
                </View>
              </View>
            </Squish>
          </Rise>;
        })}
      </View>)}</View>
    </View>)}
    {more && filter !== 'missed' && <FieldButton label="Older pages" secondary busy={loading} onPress={() => void load(items.length)} />}
    {open && <MemoryDetail memory={open} onClose={() => setOpen(null)} />}
    {target && <CompleteQuestModal key={target.id} target={target} onClose={() => setTarget(null)} onCompleted={() => { setTarget(null); void load(); }} />}
  </FieldPage>;
}

function MemoryDetail({ memory, onClose }: { memory: DisplayMemory; onClose: () => void }) {
  const tone = categoryOf(memory.category);
  return <Modal visible animationType="slide" onRequestClose={onClose}>
    <ScrollView style={{ backgroundColor: tone.tint }} contentContainerStyle={styles.detail}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}><X size={20} color={palette.ink} /></Pressable>
      <View style={styles.bigCard}>
        {memory.photoUrl && <Image source={{ uri: memory.photoUrl }} style={{ width: '100%', aspectRatio: 4 / 5, borderRadius: 14 }} contentFit="cover" accessibilityLabel="Your quest photo" />}
        <View style={{ gap: 8, padding: 6, paddingTop: 14 }}>
          <Text style={type.heading}>{memory.caption || memory.prompt || 'A saved moment'}</Text>
          {!!memory.caption && !!memory.prompt && <Text style={type.small}>{memory.prompt}</Text>}
          <Text style={[type.label, { color: tone.ink }]}>{new Date(memory.created_at).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}{memory.is_ghost ? ' · Shared as a Ghost Note' : ' · Just for you'}</Text>
        </View>
      </View>
      <FieldButton label="Open in maps" secondary icon={<MapPin size={18} color={palette.ink} />} onPress={() => void Linking.openURL(`https://www.openstreetmap.org/?mlat=${memory.latitude}&mlon=${memory.longitude}#map=17/${memory.latitude}/${memory.longitude}`)} />
    </ScrollView>
  </Modal>;
}

const styles = StyleSheet.create({
  missed: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingRight: 12, borderRadius: radii.lg },
  doIt: { height: 42, paddingHorizontal: 18, borderRadius: radii.pill, backgroundColor: palette.ink, justifyContent: 'center' },
  columns: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  column: { flex: 1, gap: 12 },
  card: { borderRadius: radii.lg, overflow: 'hidden', backgroundColor: palette.white, ...glow(palette.ink, 0.08) },
  photo: { width: '100%' },
  missing: { aspectRatio: 0.9, alignItems: 'center', justifyContent: 'center' },
  label: { position: 'absolute', left: 8, right: 8, bottom: 8, padding: 10, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.94)', gap: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  detail: { padding: 20, paddingTop: 64, gap: 20, maxWidth: 520, width: '100%', alignSelf: 'center' },
  close: { position: 'absolute', top: 16, right: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  bigCard: { backgroundColor: palette.white, borderRadius: 22, padding: 12, transform: [{ rotate: '-1.5deg' }], ...glow(palette.ink, 0.1) },
});
