import { useCallback, useState } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, Flame, Map as MapIcon, Sparkles } from 'lucide-react-native';
import { FieldPage, FieldButton, FieldNotice, Squish } from '@/components/FieldUI';
import { CATEGORY_ICONS } from '@/components/Stickers';
import { GlowBlob, Rise, Surface } from '@/components/Glow';
import { PremiumSheet } from '@/components/PremiumSheet';
import { useProfile } from '@/providers/profile-provider';
import { useAuth } from '@/providers/auth-provider';
import { useEntitlements } from '@/providers/entitlements-provider';
import { useExplorer } from '@/hooks/use-explorer';
import { supabase } from '@/lib/supabase';
import { interestLabels } from '@/lib/journal';
import { categories, CategoryKey, categoryKey, categoryOf, fonts, glow, palette, radii, type } from '@/theme/pop';

const PASSPORT: CategoryKey[] = ['architecture', 'food', 'nature', 'sensory', 'art', 'culture', 'history'];
const SHORT: Record<string, string> = { architecture: 'Buildings', food: 'Food', nature: 'Nature', sensory: 'Photo', art: 'Art', culture: 'Culture', history: 'History' };
const TILTS = [-8, 6, -3, 9, -6, 4, -9, 7];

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

  const byCategory = new Map<string, number>();
  for (const m of explorer.memories) { const key = categoryKey(m.category); byCategory.set(key, (byCategory.get(key) ?? 0) + 1); }
  const riddles = counts?.[2] ?? 0;
  const stamps = [...PASSPORT.map(key => ({ key, label: SHORT[key], count: byCategory.get(key) ?? 0 })), { key: 'riddle' as const, label: 'Curator', count: riddles }];
  const total = explorer.memories.length;

  return <FieldPage title={<View style={styles.head}>
      <View style={styles.avatarWrap}>
        <LinearGradient colors={[palette.violet, palette.peach, palette.mint, palette.sky]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <View style={styles.avatar}><Text style={styles.initials}>{initials || 'NH'}</Text></View>
      </View>
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={styles.name} numberOfLines={1}>{profile?.first_name} {profile?.last_name}</Text>
        {!!explorer.city?.name && <Text style={type.small}>Exploring {explorer.city.name}</Text>}
      </View>
    </View>}>
    <PremiumSheet visible={paywall} onClose={() => setPaywall(false)} />

    <Rise index={0} style={styles.row}>
      <LinearGradient colors={categories.food.tile} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.highlight}>
        <Flame size={22} color={palette.hibiscus} fill={palette.hibiscus} />
        <Text style={styles.big}>{weeks} {weeks === 1 ? 'week' : 'weeks'}</Text>
        <Text style={[type.small, { color: categories.food.ink, fontFamily: fonts.semibold }]}>in a row{explorer.streak.skipUsed ? ', one skip used' : ''}</Text>
      </LinearGradient>
      <Squish label="Open map" onPress={() => router.push('/map')} style={{ flex: 1 }}>
        <LinearGradient colors={categories.architecture.tile} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.highlight, { flex: 0 }]}>
          <MapIcon size={22} color={palette.violet} />
          <Text style={styles.big}>{explorer.percent}%</Text>
          <Text style={[type.small, { color: categories.architecture.ink, fontFamily: fonts.semibold }]}>of {explorer.city?.name || 'your city'} cleared</Text>
        </LinearGradient>
      </Squish>
    </Rise>

    <Rise index={1}>
      <Surface>
        <View style={styles.between}>
          <Text accessibilityRole="header" style={type.heading}>Passport</Text>
          <Text style={[type.small, { fontFamily: fonts.semibold }]}>{total + riddles} {total + riddles === 1 ? 'stamp' : 'stamps'}</Text>
        </View>
        <View style={styles.passport}>
          {stamps.map((stamp, i) => {
            const earned = stamp.count > 0;
            const tone = stamp.key === 'riddle' ? { tile: ['#FFF6C8', '#FFE38A'] as const, ink: '#6E5200' } : categories[stamp.key];
            const Icon = stamp.key === 'riddle' ? Sparkles : CATEGORY_ICONS[stamp.key];
            return <View key={stamp.key} style={styles.stampCell} accessible accessibilityLabel={`${stamp.label}: ${earned ? `${stamp.count} stamps` : 'not yet earned'}`}>
              {earned
                ? <LinearGradient colors={['#FFFFFF', tone.tile[1]]} start={{ x: 0.2, y: 0.1 }} end={{ x: 0.9, y: 1 }} style={[styles.stamp, { transform: [{ rotate: `${TILTS[i]}deg` }] }]}>
                    <Icon size={26} color={tone.ink} strokeWidth={2.1} />
                  </LinearGradient>
                : <View style={[styles.stamp, styles.stampEmpty]}><Icon size={24} color="#8E8AA3" strokeWidth={2} /></View>}
              <Text style={[type.label, { color: earned ? palette.ink : palette.inkMuted }]} numberOfLines={1}>{stamp.label}{earned ? ` ${stamp.count}` : ''}</Text>
            </View>;
          })}
        </View>
        <FieldNotice error={error} />
        {counts && <Text style={type.small}>{counts[3]} Ghost {counts[3] === 1 ? 'Note' : 'Notes'} left for other explorers.</Text>}
      </Surface>
    </Rise>

    {!!profile?.interests.length && <Rise index={2} style={{ gap: 10 }}><Text accessibilityRole="header" style={type.heading}>What draws you out</Text>
      <View style={styles.chips}>{profile.interests.map(interest => <View key={interest} style={[styles.chip, { backgroundColor: categoryOf(interest).tint }]}>
        <Text style={[type.label, { color: categoryOf(interest).ink, fontSize: 13 }]}>{interestLabels[interest] || interest}</Text>
      </View>)}</View></Rise>}

    <Rise index={3}>
      <Squish label={premium ? 'New Here Plus is on' : 'See New Here Plus'} onPress={() => setPaywall(true)} style={styles.premium}>
        <LinearGradient colors={['#D9F7E8', '#E9E3FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <GlowBlob color="#A794FF" size={140} style={{ right: -30, top: -40 }} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[type.heading, { fontSize: 16 }]}>{premium ? 'Plus is on' : 'Unlock more map moods'}</Text>
          <Text style={[type.small, { color: palette.inkSoft }]}>{premium ? `Map theme: ${mapTheme.name}` : 'Sorbet, Blueprint, Neon Tide and more with Plus'}</Text>
        </View>
        <View style={styles.plusPill}><Crown size={14} color={palette.white} /><Text style={[type.label, { color: palette.white, fontSize: 13 }]}>{premium ? 'Plus' : 'See Plus'}</Text></View>
      </Squish>
    </Rise>

    <FieldButton label="Sign out" secondary busy={signingOut} onPress={() => void signOut()} />
  </FieldPage>;
}

const styles = StyleSheet.create({
  head: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarWrap: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFC9B2', borderWidth: 3, borderColor: palette.paper, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.heavy, fontSize: 19, color: palette.ink },
  name: { fontFamily: fonts.heavy, fontSize: 24, lineHeight: 30, letterSpacing: -0.6, color: palette.ink },
  row: { flexDirection: 'row', gap: 12 },
  highlight: { flex: 1, borderRadius: radii.lg, padding: 16, gap: 4, minHeight: 128 },
  big: { fontFamily: fonts.heavy, fontSize: 28, lineHeight: 34, letterSpacing: -0.9, color: palette.ink },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  passport: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  stampCell: { width: '25%', alignItems: 'center', gap: 6 },
  stamp: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', ...glow(palette.ink, 0.1) },
  stampEmpty: { borderWidth: 2, borderStyle: 'dashed', borderColor: '#D6D2E4', backgroundColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radii.pill },
  premium: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18, borderRadius: radii.lg, overflow: 'hidden' },
  plusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 16, borderRadius: radii.pill, backgroundColor: palette.ink },
});
