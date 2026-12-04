import { useCallback, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, Check } from 'lucide-react-native';
import { FieldButton, FieldNotice, FieldPage, Pill, Squish } from '@/components/FieldUI';
import { CategorySticker } from '@/components/Stickers';
import { CompleteQuestModal } from '@/components/CompleteQuestModal';
import { CompletionTarget, getPastQuests, PastQuest } from '@/lib/backend';
import { categoryOf, fonts, palette, radii, type } from '@/theme/pop';

export function PastQuestsScreen() {
  const [quests, setQuests] = useState<PastQuest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [more, setMore] = useState(false);
  const [target, setTarget] = useState<CompletionTarget | null>(null);
  const revision = useRef(0);
  const load = useCallback(async (offset = 0) => {
    const request = ++revision.current;
    setLoading(true); setError('');
    try {
      const data = await getPastQuests(offset);
      if (request !== revision.current) return;
      setQuests(previous => offset ? [...previous, ...data.quests.filter(q => !previous.some(p => p.id === q.id))] : data.quests);
      setMore(data.quests.length === 50);
    } catch (err) { if (request === revision.current) setError(err instanceof Error ? err.message : 'Unable to load past quests.'); }
    finally { if (request === revision.current) setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); return () => { revision.current++; }; }, [load]));

  const back = <Squish label="Back" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.back}><ArrowLeft color={palette.ink} size={22} /></Squish>;
  return <FieldPage title="Past quests" action={back}>
    <Text style={type.body}>Missed a day? Unfinished quests can still become memories.</Text>
    <FieldNotice error={error} loading={loading && !quests.length} empty={!loading && !error && !quests.length ? 'No past quests yet. Today’s quests land here once they expire.' : undefined} retry={() => void load()} />
    <View style={{ gap: 14 }}>
      {quests.map(quest => {
        const curator = quest.kind === 'curator';
        const tone = curator ? { tint: palette.night, ink: palette.white, label: 'Weekly riddle' } : categoryOf(quest.category);
        const done = quest.status === 'completed';
        return <View key={quest.id} style={[styles.card, { backgroundColor: tone.tint }, done && { opacity: 0.72 }]}>
          <View style={styles.row}>
            {curator ? <Pill label="Weekly riddle" color={palette.night} background={palette.sunshine} /> : <CategorySticker category={quest.category} size={36} />}
            <Text style={[type.label, { color: tone.ink }]}>{curator ? '' : `${tone.label} · `}{new Date(quest.issued_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</Text>
          </View>
          <Text style={[curator ? styles.riddle : styles.prompt, { color: curator ? palette.white : palette.ink }]}>{quest.prompt}</Text>
          {done
            ? <View style={styles.row}><Check color={curator ? palette.sunshine : palette.leaf} size={18} strokeWidth={3} /><Text style={[type.label, { color: curator ? palette.sunshine : palette.leaf }]}>Found it</Text></View>
            : <FieldButton label="Capture it now" tone={curator ? 'light' : 'primary'} onPress={() => setTarget({ id: quest.id, kind: quest.kind, prompt: quest.prompt, category: quest.category })} />}
        </View>;
      })}
    </View>
    {more && <FieldButton label="Load more" secondary busy={loading} onPress={() => void load(quests.length)} />}
    {target && <CompleteQuestModal key={target.id} target={target} onClose={() => setTarget(null)} onCompleted={() => { setTarget(null); void load(); }} />}
  </FieldPage>;
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: palette.line },
  card: { borderRadius: radii.lg, padding: 20, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prompt: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, letterSpacing: -0.3 },
  riddle: { ...type.riddle, fontSize: 24, lineHeight: 30 },
});
