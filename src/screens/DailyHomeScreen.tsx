import { useProfile } from '../providers/profile-provider';
import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { AppState, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { Check, Flame, Lock, Sparkles } from 'lucide-react-native';
import { CompleteQuestModal } from '../components/CompleteQuestModal';
import { City, CompletionTarget, CuratorResponse, DailyQuest, getCity, getCuratorQuest, getDailyQuests, retryCityDiscovery } from '../lib/backend';
import { FieldPage, FieldButton, FieldNotice, Squish } from '@/components/FieldUI';
import { CategorySticker } from '@/components/Stickers';
import { timeRemaining } from '@/lib/journal';
import { useExplorer } from '@/hooks/use-explorer';
import { categoryOf, glow, palette, radii, type } from '@/theme/pop';

function greeting(date: Date) {
  const h = date.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

async function quietPosition() {
  try {
    const permission = await Location.getForegroundPermissionsAsync();
    if (!permission.granted) return null;
    const last = await Location.getLastKnownPositionAsync();
    return last ? { latitude: last.coords.latitude, longitude: last.coords.longitude } : null;
  } catch { return null; }
}

export function DailyHomeScreen() {
  const { profile } = useProfile();
  const cityId = profile?.city_id;
  const explorer = useExplorer();
  const { width } = useWindowDimensions();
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
    const position = await quietPosition();
    await Promise.all([
      getDailyQuests().then(data => { if (request === revision.current) setQuests(data.quests); })
        .catch(err => { if (request === revision.current) setError(err instanceof Error ? err.message : 'Unable to load quests.'); }),
      getCuratorQuest(position).then(data => { if (request === revision.current) setCurator(data); })
        .catch(err => { if (request === revision.current) setCuratorError(err instanceof Error ? err.message : 'Unable to load the weekly riddle.'); }),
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

  const cardWidth = Math.min(width, 560) - 64;
  const cityName = city?.name || explorer.city?.name;
  const weeks = explorer.streak.weeks;
  const onCompleted = () => { setTarget(null); revision.current++; inFlight.current = false; void fetchQuests(); void explorer.reload(); };

  return <FieldPage title="Today" action={<View style={[styles.streak, weeks ? null : { backgroundColor: palette.white }]} accessibilityLabel={`${weeks} weeks exploring`}>
      <Flame size={16} color={weeks ? palette.white : palette.coral600} fill={weeks ? palette.white : 'transparent'} />
      <Text style={[type.label, { color: weeks ? palette.white : palette.ink }]}>{weeks ? `${weeks} ${weeks === 1 ? 'week' : 'weeks'}` : 'Start a streak'}</Text>
    </View>}>
    {target && <CompleteQuestModal key={target.id} target={target} cityName={cityName} onClose={() => setTarget(null)} onCompleted={onCompleted} />}
    <Text style={[type.body, { marginTop: -16 }]}>{greeting(new Date(now))}{profile?.first_name ? `, ${profile.first_name}` : ''}. {new Date(now).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: profile?.timezone || undefined })}.</Text>

    <Squish label="Open your map" onPress={() => router.push('/map')} style={styles.progressWrap}>
      <LinearGradient colors={[palette.coral, palette.hibiscus]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.progress}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <Text style={styles.percent}>{explorer.percent}%</Text>
          <Text style={[type.body, { color: palette.white, flex: 1 }]}>of {cityName || 'your city'} uncovered</Text>
        </View>
        <View style={styles.bar}><View style={[styles.barFill, { width: `${Math.max(explorer.percent, 2)}%` }]} /></View>
        <Text style={[type.small, { color: '#FFE8E0' }]}>{explorer.streak.activeThisWeek ? 'You explored this week. Nice.' : weeks ? 'Find one place this week to keep your streak.' : 'Every quest you finish clears a little more fog.'}</Text>
      </LinearGradient>
    </Squish>

    <View style={{ gap: 12 }}>
      <Text style={type.heading}>Today’s quests</Text>
      <FieldNotice error={error || undefined} loading={!quests && !error} retry={() => void fetchQuests()} empty={quests?.length === 0 ? 'You’ve tried every daily prompt. You can still finish one from Past quests.' : undefined} />
      {!!quests?.length && <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardWidth + 12} decelerationRate="fast" contentContainerStyle={{ gap: 12, paddingRight: 20 }} style={{ marginHorizontal: -20, paddingLeft: 20 }}>
        {quests.map(quest => {
          const tone = categoryOf(quest.category);
          const complete = quest.status === 'completed';
          return <View key={quest.id} style={[styles.quest, { width: cardWidth, backgroundColor: tone.tint }, glow(tone.hue, 0.12)]}>
            <View style={styles.questTop}>
              <CategorySticker category={quest.category} size={52} />
              <View style={styles.time}><Text style={[type.label, { color: tone.ink }]}>{complete ? 'Done' : timeRemaining(quest.expires_at, now)}</Text></View>
            </View>
            <Text style={[type.label, { color: tone.ink }]}>{tone.label}</Text>
            <Text style={[type.heading, { fontSize: 26, lineHeight: 30, minHeight: 90 }]}>{quest.prompt}</Text>
            {complete
              ? <View style={styles.done}><Check size={18} color={palette.leaf} /><Text style={[type.label, { color: palette.leaf }]}>Memory saved</Text></View>
              : <FieldButton label="I’m on it" tone="ink" onPress={() => setTarget({ id: quest.id, kind: 'daily', prompt: quest.prompt, category: quest.category })} />}
          </View>;
        })}
      </ScrollView>}
    </View>

    <LinearGradient colors={[palette.night, '#3B2F96', palette.ultraviolet]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.riddle}>
      <View style={styles.questTop}>
        <View style={styles.riddleTag}><Sparkles size={14} color={palette.sunshine} /><Text style={[type.label, { color: palette.sunshine }]}>Weekly riddle</Text></View>
        {curator?.quest && <Text style={[type.label, { color: '#D9D4FF' }]}>{timeRemaining(curator.quest.expires_at, now)}</Text>}
      </View>
      {curatorError ? <View style={{ gap: 16 }}><Text accessibilityRole="alert" style={styles.lightBody}>{curatorError}</Text><FieldButton label="Try again" tone="light" onPress={() => void fetchQuests()} /></View>
        : !curator ? <View style={styles.riddleSkeleton} />
        : curator.quest ? <>
          <Text style={type.riddle}>{curator.quest.riddle}</Text>
          {!!curator.quest.hints?.length && <View style={{ gap: 8 }}>
            {curator.quest.hints.map(hint => <View key={hint.kind} style={[styles.hint, !hint.unlocked && styles.hintLocked]}>
              {hint.unlocked ? <Sparkles size={14} color={palette.sunshine} /> : <Lock size={14} color="#B8B2EE" />}
              <Text style={[type.small, { color: hint.unlocked ? palette.white : '#B8B2EE', flex: 1 }]}>
                {hint.unlocked ? hint.text ?? (hint.kind === 'warmth' ? 'Turn on location to see how close you are.' : 'Hint unavailable') : `New hint ${new Date(hint.unlocks_at).toLocaleDateString(undefined, { weekday: 'long' })}`}
              </Text>
            </View>)}
          </View>}
          {curator.quest.status === 'completed'
            ? <View style={[styles.done, { backgroundColor: 'rgba(255,255,255,0.14)' }]}><Check size={18} color={palette.sunshine} /><Text style={[type.label, { color: palette.white }]}>Solved this week</Text></View>
            : <FieldButton label="I found it" tone="light" onPress={() => setTarget({ id: curator.quest!.id, kind: 'curator', prompt: curator.quest!.riddle })} />}
        </>
        : <Text style={styles.lightBody}>{curator.reason === 'not_yet' ? `Your next riddle arrives ${curator.next_available_at ? new Date(curator.next_available_at).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : 'soon'}.` : curator.reason === 'city_not_ready' ? city?.status === 'failed' ? 'We couldn’t finish mapping your city. Give it another try.' : 'We’re mapping places in your city. Check back shortly.' : curator.reason === 'no_eligible_places' ? 'You’ve found every place we know about. New ones are on the way.' : 'Finish setting up your city to get a riddle.'}</Text>}
      {city?.status === 'failed' && <FieldButton label="Retry place discovery" tone="light" busy={retrying} onPress={() => void retryDiscovery()} />}
    </LinearGradient>
    <FieldButton label="Past quests" secondary onPress={() => router.push('/explore')} />
  </FieldPage>;
}
const styles = StyleSheet.create({
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: palette.coral600 },
  progressWrap: { borderRadius: radii.lg, ...glow(palette.hibiscus, 0.25) },
  progress: { borderRadius: radii.lg, padding: 20, gap: 12 },
  percent: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 44, lineHeight: 46, color: palette.white, letterSpacing: -1 },
  bar: { height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5, backgroundColor: palette.sunshine },
  quest: { borderRadius: radii.lg, padding: 20, gap: 10 },
  questTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  time: { backgroundColor: 'rgba(255,255,255,0.75)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: radii.pill },
  done: { flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-start', backgroundColor: palette.white, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.pill },
  riddle: { padding: 24, borderRadius: radii.lg, gap: 18 },
  riddleTag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  riddleSkeleton: { height: 120, borderRadius: radii.md, backgroundColor: 'rgba(255,255,255,0.1)' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: radii.sm, padding: 12 },
  hintLocked: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderStyle: 'dashed' },
  lightBody: { ...type.body, color: '#E6E2FB' },
});
