import { useProfile } from '../providers/profile-provider';
import { useCallback, useEffect, useRef, useState } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { Check, Flame, Lock, Sparkles } from 'lucide-react-native';
import { CompleteQuestModal } from '../components/CompleteQuestModal';
import { City, CompletionTarget, CuratorResponse, DailyQuest, getCity, getCuratorQuest, getDailyQuests, retryCityDiscovery } from '../lib/backend';
import { FieldPage, FieldButton, FieldNotice, Squish } from '@/components/FieldUI';
import { Atlas } from '@/components/Atlas';
import { Rise } from '@/components/Glow';
import { QuestDeck } from '@/components/QuestDeck';
import { timeRemaining } from '@/lib/journal';
import { useExplorer } from '@/hooks/use-explorer';
import { PremiumSheet } from '@/components/PremiumSheet';
import { useEntitlements } from '@/providers/entitlements-provider';
import { fonts, glow, palette, radii, type } from '@/theme/pop';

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
  const { premium } = useEntitlements();
  const [paywall, setPaywall] = useState(false);
  const { capture } = useLocalSearchParams<{ capture?: string }>();
  const [dismissedCapture, setDismissedCapture] = useState<string | undefined>(undefined);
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
      // Curator Quests are part of Plus, so free accounts never ask for one.
      premium ? getCuratorQuest(position).then(data => { if (request === revision.current) setCurator(data); })
        .catch(err => { if (request === revision.current) setCuratorError(err instanceof Error ? err.message : 'Unable to load your Curator Quest.'); }) : Promise.resolve(),
      cityId ? getCity(cityId).then(data => { if (request === revision.current) setCity(data); })
        .catch(() => { if (request === revision.current) setCity(null); }) : Promise.resolve(),
    ]);
    if (request === revision.current) inFlight.current = false;
  }, [cityId, premium]);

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
    const curatorExpired = premium && curator?.quest && new Date(curator.quest.expires_at).getTime() <= now;
    const cooldownEnded = curator?.next_available_at && new Date(curator.next_available_at).getTime() <= now;
    if (dailyExpired || curatorExpired || cooldownEnded || (premium && curator?.reason === 'city_not_ready')) void fetchQuests();
  }, [now, quests, curator, fetchQuests, premium]);

  const cityName = city?.name || explorer.city?.name;
  const weeks = explorer.streak.weeks;
  const onCompleted = () => { setTarget(null); revision.current++; inFlight.current = false; void fetchQuests(); void explorer.reload(); };
  const firstName = profile?.first_name;

  // The tab bar's capture button lands here: open the first quest that is still open.
  const pending: CompletionTarget | null = (() => {
    if (!capture || capture === dismissedCapture || !quests) return null;
    const open = quests.find(q => q.status !== 'completed');
    if (open) return { id: open.id, kind: 'daily', prompt: open.prompt, category: open.category };
    if (premium && curator?.quest && curator.quest.status !== 'completed') return { id: curator.quest.id, kind: 'curator', prompt: curator.quest.riddle };
    return null;
  })();
  const active = target ?? pending;
  const closeCapture = () => { setTarget(null); setDismissedCapture(capture); };

  const header = <View style={styles.header}>
    <View style={styles.avatar}><Text style={styles.avatarText}>{(firstName?.[0] ?? 'N').toUpperCase()}</Text></View>
    <View style={{ flex: 1 }}>
      <Text style={type.small}>{new Date(now).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: profile?.timezone || undefined })}</Text>
      <Text accessibilityRole="header" style={styles.hello}>{greeting(new Date(now))}{firstName ? `, ${firstName}` : ''}</Text>
    </View>
    <View style={styles.streak} accessibilityLabel={weeks ? `${weeks} weeks exploring in a row` : 'No streak yet'}>
      <Flame size={16} color={palette.hibiscus} fill={weeks ? palette.hibiscus : 'transparent'} />
      <Text style={[type.label, { color: palette.ink, fontSize: 13 }]}>{weeks ? `${weeks} wk${weeks === 1 ? '' : 's'}` : 'Start'}</Text>
    </View>
  </View>;

  return <FieldPage title="" action={header}>
    <PremiumSheet visible={paywall} onClose={() => setPaywall(false)} />
    {active && <CompleteQuestModal key={active.id} target={active} cityName={cityName} onClose={closeCapture} onCompleted={() => { setDismissedCapture(capture); onCompleted(); }} />}

    <Rise index={0}>
      <Squish label={`Open your map. ${explorer.percent}% of ${cityName || 'your city'} uncovered`} onPress={() => router.push('/map')} style={styles.glowCard}>
        <Atlas size={68} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={[type.body, { color: palette.inkMuted, fontFamily: fonts.semibold }]}>{cityName || 'Your city'} <Text style={{ color: palette.ink, fontFamily: fonts.heavy }}>{explorer.percent}% uncovered</Text></Text>
          <View style={styles.bar}><LinearGradient colors={[palette.mint, palette.violet]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.barFill, { width: `${Math.max(explorer.percent, 3)}%` }]} /></View>
          <Text style={[type.small, { fontSize: 12 }]}>{explorer.streak.activeThisWeek ? 'You explored this week. Nice.' : weeks ? 'Find one place this week to keep your streak.' : 'Every quest you finish clears a little more mist.'}</Text>
        </View>
      </Squish>
    </Rise>

    <Rise index={1}>
      {quests?.length
        ? <QuestDeck quests={quests} now={now} onStart={quest => setTarget({ id: quest.id, kind: 'daily', prompt: quest.prompt, category: quest.category })} />
        : <View style={{ gap: 12 }}>
            <Text accessibilityRole="header" style={type.heading}>Today’s quests</Text>
            <FieldNotice error={error || undefined} loading={!quests && !error} retry={() => void fetchQuests()} empty={quests?.length === 0 ? 'You’ve tried every daily prompt. You can still finish one from your Journal.' : undefined} />
          </View>}
    </Rise>

    <Rise index={2}>
      {premium ? <LinearGradient colors={['#FFF6C8', '#FFE38A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.riddle}>
        <View style={styles.row}>
          <View style={styles.riddleTag}><Sparkles size={14} color="#6E5200" /><Text style={[type.label, { color: '#6E5200' }]}>Curator Quest</Text></View>
          {curator?.quest && <Text style={[type.label, { color: '#6E5200' }]}>{timeRemaining(curator.quest.expires_at, now)}</Text>}
        </View>
        {curatorError ? <View style={{ gap: 14 }}><Text accessibilityRole="alert" style={type.body}>{curatorError}</Text><FieldButton label="Try again" tone="light" onPress={() => void fetchQuests()} /></View>
          : !curator ? <View style={styles.riddleSkeleton} />
          : curator.quest ? <>
            <Text style={type.riddle}>{curator.quest.riddle}</Text>
            {!!curator.quest.hints?.length && <View style={{ gap: 8 }}>
              {curator.quest.hints.map(hint => <View key={hint.kind} style={[styles.hint, !hint.unlocked && styles.hintLocked]}>
                {hint.unlocked ? <Sparkles size={14} color="#6E5200" /> : <Lock size={14} color="#8A7A3A" />}
                <Text style={[type.small, { color: hint.unlocked ? palette.ink : '#6E5200', flex: 1 }]}>
                  {hint.unlocked ? hint.text ?? (hint.kind === 'warmth' ? 'Turn on location to see how close you are.' : 'Hint unavailable') : `New hint ${new Date(hint.unlocks_at).toLocaleDateString(undefined, { weekday: 'long' })}`}
                </Text>
              </View>)}
            </View>}
            {curator.quest.status === 'completed'
              ? <View style={styles.done}><Check size={18} color={palette.leaf} strokeWidth={3} /><Text style={[type.label, { color: palette.leaf }]}>Solved this week</Text></View>
              : <FieldButton label="I found it" tone="ink" onPress={() => setTarget({ id: curator.quest!.id, kind: 'curator', prompt: curator.quest!.riddle })} />}
          </>
          : <Text style={type.body}>{curator.reason === 'not_yet' ? `Your next riddle arrives ${curator.next_available_at ? new Date(curator.next_available_at).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : 'soon'}.` : curator.reason === 'city_not_ready' ? city?.status === 'failed' ? 'We couldn’t finish mapping your city. Give it another try.' : 'We’re mapping places in your city. Check back shortly.' : curator.reason === 'no_eligible_places' ? 'You’ve found every place we know about. New ones are on the way.' : 'Finish setting up your city to get a riddle.'}</Text>}
        {city?.status === 'failed' && <FieldButton label="Retry place discovery" tone="light" busy={retrying} onPress={() => void retryDiscovery()} />}
      </LinearGradient> : <Squish label="Curator Quests come with Plus" onPress={() => setPaywall(true)} style={styles.teaserWrap}>
        <LinearGradient colors={['#FFF6C8', '#FFE38A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.riddle}>
          <View style={styles.row}>
            <View style={styles.riddleTag}><Sparkles size={14} color="#6E5200" /><Text style={[type.label, { color: '#6E5200' }]}>Curator Quest</Text></View>
            <View style={styles.plus}><Lock size={12} color={palette.white} /><Text style={[type.label, { color: palette.white }]}>Plus</Text></View>
          </View>
          <Text style={type.riddle}>A weekly riddle that leads you to one of the city’s hidden places, with hints that unlock as the week goes on.</Text>
          <Text style={[type.label, { color: palette.ink, fontSize: 14 }]}>See what Plus includes</Text>
        </LinearGradient>
      </Squish>}
    </Rise>
  </FieldPage>;
}

const styles = StyleSheet.create({
  header: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FFC9B2', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.heavy, fontSize: 17, color: palette.ink },
  hello: { fontFamily: fonts.heavy, fontSize: 22, lineHeight: 28, letterSpacing: -0.5, color: palette.ink },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 14, borderRadius: radii.pill, backgroundColor: palette.white, ...glow(palette.ink, 0.06) },
  glowCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radii.lg, backgroundColor: palette.white, ...glow(palette.ink, 0.06) },
  bar: { height: 8, borderRadius: 4, backgroundColor: '#EFECF8', overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  riddle: { padding: 20, borderRadius: radii.lg, gap: 14 },
  riddleTag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  teaserWrap: { borderRadius: radii.lg },
  plus: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.pill, backgroundColor: palette.ink },
  riddleSkeleton: { height: 90, borderRadius: radii.md, backgroundColor: 'rgba(255,255,255,0.45)' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: radii.sm, padding: 12 },
  hintLocked: { backgroundColor: 'rgba(255,255,255,0.25)', borderWidth: 1, borderColor: 'rgba(110,82,0,0.25)', borderStyle: 'dashed' },
  done: { flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-start', backgroundColor: palette.white, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radii.pill },
});
