import { useCallback, useState } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, Flame } from 'lucide-react-native';
import { FieldPage, FieldButton, FieldNotice, Squish } from '@/components/FieldUI';
import { CategorySticker } from '@/components/Stickers';
import { PremiumSheet } from '@/components/PremiumSheet';
import { useProfile } from '@/providers/profile-provider';
import { useAuth } from '@/providers/auth-provider';
import { useEntitlements } from '@/providers/entitlements-provider';
import { useExplorer } from '@/hooks/use-explorer';
import { supabase } from '@/lib/supabase';
import { interestLabels } from '@/lib/journal';
import { categoryOf, palette, radii, type } from '@/theme/pop';

const STATS = [
  { label: 'Memories saved', colour: palette.coral600 },
  { label: 'Daily quests done', colour: palette.lagoon },
  { label: 'Riddles solved', colour: palette.ultraviolet },
  { label: 'Ghost Notes left', colour: palette.hibiscus },
];

export function ProfileScreen() {
  const { profile } = useProfile();
  const { session } = useAuth();
  const { premium, mapTheme } = useEntitlements();
  const explorer = useExplorer();
  const [counts, setCounts] = useState<number[] | null>(null);
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [paywall, setPaywall] = useState(false);
  useFocusEffect(useCallback(() => {
    let active = true;
    setError(''); setCounts(null);
    const id = session?.user.id;
    if (!id) return;
    void Promise.all([
      supabase.from('memories').select('id', { count: 'exact' }).limit(0).eq('user_id', id),
      supabase.from('user_daily_quests').select('id', { count: 'exact' }).limit(0).eq('user_id', id).eq('status', 'completed'),
      supabase.from('curator_quests').select('id', { count: 'exact' }).limit(0).eq('user_id', id).eq('status', 'completed'),
      supabase.from('memories').select('id', { count: 'exact' }).limit(0).eq('user_id', id).eq('is_ghost', true),
    ]).then(results => { if (!active) return; const failure = results.find(r => r.error)?.error; if (failure) setError(`Unable to load your activity: ${failure.message}`); else setCounts(results.map(r => r.count ?? 0)); });
    return () => { active = false; };
  }, [session]));
  async function signOut() {
    setSigningOut(true); setError('');
    try { const result = await supabase.auth.signOut(); if (result.error) throw result.error; }
    catch { setError('Unable to sign out. Please try again.'); }
    finally { setSigningOut(false); }
  }
  const initials = `${profile?.first_name?.slice(0, 1) ?? ''}${profile?.last_name?.slice(0, 1) ?? ''}`;
  const weeks = explorer.streak.weeks;

  return <FieldPage title="You">
    <PremiumSheet visible={paywall} onClose={() => setPaywall(false)} />
    <View style={styles.hero}>
      <LinearGradient colors={[palette.coral, palette.sunshine, palette.lagoon, palette.ultraviolet]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ring}>
        <View style={styles.avatar}><Text style={[type.title, { fontSize: 30 }]}>{initials}</Text></View>
      </LinearGradient>
      <Text style={[type.title, { textAlign: 'center' }]}>{profile?.first_name} {profile?.last_name}</Text>
      {!!explorer.city?.name && <Text style={type.body}>Exploring {explorer.city.name}</Text>}
    </View>

    <View style={styles.row}>
      <View style={[styles.highlight, { backgroundColor: palette.coral600 }]}>
        <Flame size={22} color={palette.white} fill={palette.white} />
        <Text style={styles.big}>{weeks}</Text>
        <Text style={[type.small, { color: '#FFE3DA' }]}>{weeks === 1 ? 'week' : 'weeks'} exploring{explorer.streak.skipUsed ? ' (one week skipped)' : ''}</Text>
      </View>
      <Squish label="Open map" onPress={() => router.push('/map')} style={[styles.highlight, { backgroundColor: palette.night }]}>
        <Text style={[type.label, { color: palette.sunshine }]}>Uncovered</Text>
        <Text style={styles.big}>{explorer.percent}%</Text>
        <Text style={[type.small, { color: '#D9D4FF' }]}>of your city</Text>
      </Squish>
    </View>

    <FieldNotice error={error} loading={!counts && !error} />
    {counts && <View style={styles.grid}>{STATS.map((stat, index) => <View key={stat.label} style={styles.stat}>
      <Text style={[styles.statValue, { color: stat.colour }]}>{counts[index]}</Text>
      <Text style={type.small}>{stat.label}</Text>
    </View>)}</View>}

    {!!profile?.interests.length && <View style={{ gap: 12 }}><Text style={type.heading}>What draws you out</Text>
      <View style={styles.chips}>{profile.interests.map(interest => <View key={interest} style={[styles.chip, { backgroundColor: categoryOf(interest).tint }]}>
        <CategorySticker category={interest} size={26} /><Text style={[type.label, { color: categoryOf(interest).ink }]}>{interestLabels[interest] || interest}</Text>
      </View>)}</View></View>}

    <Squish label="New Here Premium" onPress={() => setPaywall(true)} style={styles.premium}>
      <LinearGradient colors={[palette.sunshine, '#FFB38A']} style={styles.crown}><Crown size={20} color={palette.ink} /></LinearGradient>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[type.label, { color: palette.ink }]}>{premium ? 'Premium is on' : 'New Here Premium'}</Text>
        <Text style={type.small}>{premium ? `Map style: ${mapTheme.name}` : 'Unlock every map style'}</Text>
      </View>
    </Squish>

    <View style={{ gap: 10 }}>
      <FieldButton label="Past quests" secondary onPress={() => router.push('/explore')} />
      <FieldButton label="Sign out" secondary busy={signingOut} onPress={() => void signOut()} />
    </View>
  </FieldPage>;
}
const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  ring: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: palette.paper, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 12 },
  highlight: { flex: 1, borderRadius: radii.lg, padding: 18, gap: 4, minHeight: 140 },
  big: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 40, lineHeight: 44, color: palette.white },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { width: '47%', flexGrow: 1, backgroundColor: palette.white, borderRadius: radii.md, padding: 16, gap: 2 },
  statValue: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 32, lineHeight: 36 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 4, paddingRight: 14, paddingVertical: 4, borderRadius: radii.pill },
  premium: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: palette.white, borderRadius: radii.lg, padding: 16 },
  crown: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
