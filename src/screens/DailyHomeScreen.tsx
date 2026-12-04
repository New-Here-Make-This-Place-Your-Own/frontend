import { useProfile } from '../providers/profile-provider';
import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { CompleteQuestModal } from '../components/CompleteQuestModal';
import { City, CompletionTarget, CuratorResponse, DailyQuest, getCity, getCuratorQuest, getDailyQuests, retryCityDiscovery } from '../lib/backend';
import { ActivityIndicator, AppState, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { FieldPage, FieldButton, FieldNotice, field } from '@/components/FieldUI';
import { mainAssets } from '@/theme/main-assets';
import { entry } from '@/theme/entry';
import { timeRemaining } from '@/lib/journal';

export function DailyHomeScreen() {
  const { profile } = useProfile();
  const cityId = profile?.city_id;
  const [quests, setQuests] = useState<DailyQuest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [curator, setCurator] = useState<CuratorResponse | null>(null);
  const [curatorError, setCuratorError] = useState('');
  const [retrying, setRetrying] = useState(false);
  const [city, setCity] = useState<City | null>(null);
  const [target, setTarget] = useState<CompletionTarget | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const revision = useRef(0);
  const lastPoll = useRef(now);
  const inFlight = useRef(false);
  const focused = useRef(false);

  const fetchQuests = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    const request = revision.current;
    setError(null); setCuratorError('');
    await Promise.all([
      getDailyQuests().then(data => { if (request === revision.current) setQuests(data.quests); })
        .catch(err => { if (request === revision.current) setError(err instanceof Error ? err.message : 'Unable to load quests.'); }),
      getCuratorQuest().then(data => { if (request === revision.current) setCurator(data); })
        .catch(err => { if (request === revision.current) setCuratorError(err instanceof Error ? err.message : 'Unable to load curator quest.'); }),
      cityId ? getCity(cityId).then(data => { if (request === revision.current) setCity(data); })
        .catch(() => { if (request === revision.current) setCity(null); }) : Promise.resolve(),
    ]);
    if (request === revision.current) inFlight.current = false;
  }, [cityId]);

  async function retryDiscovery() {
    if (!cityId || retrying) return;
    setRetrying(true); setCuratorError('');
    try {
      const updated = await retryCityDiscovery(cityId);
      revision.current++; inFlight.current = false;
      setCity(updated);
      await fetchQuests();
    } catch (err) { setCuratorError(err instanceof Error ? err.message : 'Unable to retry discovery.'); }
    finally { setRetrying(false); }
  }

  useFocusEffect(useCallback(() => {
    focused.current = true;
    void fetchQuests();
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') void fetchQuests(); });
    return () => { focused.current = false; revision.current++; inFlight.current = false; subscription.remove(); };
  }, [fetchQuests]));
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!focused.current || now <= lastPoll.current) return;
    lastPoll.current = now;
    const dailyExpired = quests?.some(q => new Date(q.expires_at).getTime() <= now);
    const curatorExpired = curator?.quest && new Date(curator.quest.expires_at).getTime() <= now;
    const cooldownEnded = curator?.next_available_at && new Date(curator.next_available_at).getTime() <= now;
    if (dailyExpired || curatorExpired || cooldownEnded || curator?.reason === 'city_not_ready') void fetchQuests();
  }, [now, quests, curator, fetchQuests]);

  return <FieldPage title="Today" icon={mainAssets.imgContainer7} action={<FieldButton label="Past quests" secondary onPress={() => router.push('/explore')} />}>
    {target && <CompleteQuestModal key={target.id} target={target} onClose={() => setTarget(null)} onCompleted={() => { setTarget(null); revision.current++; inFlight.current = false; void fetchQuests(); }} />}
    <View style={{ gap: 12 }}>
      <View style={field.badge}><Text style={field.eyebrow}>{new Date(now).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long', timeZone: profile?.timezone || undefined })}{city?.name ? ` · ${city.name}` : ''}</Text></View>
      <Text style={field.title}>A little more of your everyday.</Text>
      <Text style={field.body}>Two daily prompts to help you explore. Save a photo and a note when you finish.</Text>
    </View>
    <FieldNotice error={error || undefined} loading={!quests && !error} retry={() => void fetchQuests()} empty={quests?.length === 0 ? 'You’ve tried all the daily prompts. You can still finish a quest from Past quests.' : undefined} />
    {quests?.map((quest, index) => index === 0 ? <View key={quest.id} style={styles.postcard}>
      <Image source={mainAssets.questStreet} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
      <LinearGradient colors={['#201d1744', '#201d17e8']} style={StyleSheet.absoluteFill} />
      <View style={styles.postcardTop}><Text style={styles.lightLabel}>DAILY QUEST 01</Text><Text style={styles.lightLabel}>{quest.status === 'completed' ? 'Completed' : timeRemaining(quest.expires_at, now)}</Text></View>
      <View style={{ gap: 20 }}><Text style={styles.postcardTitle}>{quest.prompt}</Text><FieldButton label={quest.status === 'completed' ? 'Memory saved' : 'Save a memory'} disabled={quest.status === 'completed'} onPress={() => setTarget({ id: quest.id, kind: 'daily', prompt: quest.prompt })} /></View>
    </View> : <LinearGradient key={quest.id} colors={['#eaf4fb', '#f2effb', '#fdeded']} style={styles.softCard}>
      <Text style={field.eyebrow}>Daily quest {String(index + 1).padStart(2, '0')}</Text>
      <View style={styles.softRow}><Text style={[field.heading, { flex: 1, minWidth: 150 }]}>{quest.prompt}</Text><Image source={mainAssets.questGarden} contentFit="cover" style={styles.insetPhoto} accessible={false} /></View>
      <View style={styles.actions}><FieldButton label={quest.status === 'completed' ? 'Memory saved' : 'Save a memory'} disabled={quest.status === 'completed'} onPress={() => setTarget({ id: quest.id, kind: 'daily', prompt: quest.prompt })} /><Text style={field.caption}>{quest.status === 'completed' ? 'Completed' : timeRemaining(quest.expires_at, now)}</Text></View>
    </LinearGradient>)}
    <View style={{ gap: 8, paddingTop: 10 }}><Text style={field.eyebrow}>Curator quest</Text><Text style={field.body}>A place to find from a few clues. A new quest is available seven days after your last one was issued.</Text></View>
    <LinearGradient colors={['#513b79', '#392c57', '#272139']} style={styles.curator}>
      <View style={styles.actions}><Text style={styles.lightLabel}>FIND THE PLACE</Text>{curator?.quest && <Text style={styles.lightLabel}>{timeRemaining(curator.quest.expires_at, now)}</Text>}</View>
      {curatorError ? <View style={{ gap: 16 }}><Text accessibilityRole="alert" style={styles.lightBody}>{curatorError}</Text><FieldButton label="Try again" onPress={() => void fetchQuests()} /></View> : !curator ? <ActivityIndicator color="#fff" /> : curator.quest ? <>
        <Text style={styles.riddle}>{curator.quest.riddle}</Text>
        <Text style={styles.lightBody}>Visit the place, then save a photo and your location to complete the quest.</Text>
        <FieldButton label={curator.quest.status === 'completed' ? 'Memory saved' : 'I found it'} disabled={curator.quest.status === 'completed'} onPress={() => setTarget({ id: curator.quest!.id, kind: 'curator', prompt: curator.quest!.riddle })} />
      </> : <Text style={styles.lightBody}>{curator.reason === 'not_yet' ? `Next quest: ${curator.next_available_at ? new Date(curator.next_available_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : 'soon'}.` : curator.reason === 'city_not_ready' ? city?.status === 'failed' ? 'Place discovery needs another try.' : 'Finding places in your city. Check back shortly.' : curator.reason === 'no_eligible_places' ? 'No new places are available right now.' : 'Finish setting up your city to receive a quest.'}</Text>}
      {city?.status === 'failed' && <FieldButton label="Retry place discovery" busy={retrying} onPress={() => void retryDiscovery()} />}
    </LinearGradient>
    <Text style={[field.caption, { textAlign: 'center' }]}>Finished quests become memories. Unfinished ones stay in Past quests.</Text>
  </FieldPage>;
}
const styles = StyleSheet.create({
  postcard: { minHeight: 360, padding: 24, borderRadius: 20, overflow: 'hidden', justifyContent: 'space-between', gap: 64, backgroundColor: '#635a44' },
  postcardTop: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  postcardTitle: { fontFamily: entry.fonts.serif, fontSize: 34, lineHeight: 41, color: '#fff' },
  lightLabel: { fontFamily: entry.fonts.semibold, fontSize: 10, lineHeight: 17, letterSpacing: .8, color: '#fff2d7' },
  lightBody: { fontFamily: entry.fonts.sans, fontSize: 13, lineHeight: 22, color: '#ece5f6' },
  softCard: { borderRadius: 20, padding: 22, gap: 22 },
  softRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 },
  insetPhoto: { width: 110, height: 150, borderRadius: 14, borderWidth: 3, borderColor: '#fff' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 },
  curator: { padding: 24, borderRadius: 20, gap: 24 },
  riddle: { fontFamily: entry.fonts.italic, fontSize: 27, lineHeight: 37, color: '#fff8ed' },
});
