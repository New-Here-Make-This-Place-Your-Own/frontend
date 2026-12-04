import { useCallback, useState } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { Text, View } from 'react-native';
import { FieldPage, FieldButton, FieldNotice, field } from '@/components/FieldUI';
import { useProfile } from '@/providers/profile-provider';
import { useAuth } from '@/providers/auth-provider';
import { supabase } from '@/lib/supabase';
import { getCity } from '@/lib/backend';
import { interestLabels } from '@/lib/journal';
import { mainAssets } from '@/theme/main-assets';

export function ProfileScreen() {
  const { profile } = useProfile();
  const { session } = useAuth();
  const [counts, setCounts] = useState<number[] | null>(null);
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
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
    if (profile?.city_id) void getCity(profile.city_id).then(c => { if (active) setCity(c.name); }).catch(() => { if (active) setCity(''); });
    return () => { active = false; };
  }, [session, profile]));
  async function signOut() {
    setSigningOut(true); setError('');
    try { const result = await supabase.auth.signOut(); if (result.error) throw result.error; }
    catch { setError('Unable to sign out. Please try again.'); }
    finally { setSigningOut(false); }
  }
  return <FieldPage title="You" icon={mainAssets.imgContainer10}>
    <View style={{ alignItems: 'center', gap: 14, paddingVertical: 16 }}>
      <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#f1dfca', alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: '#fff' }}><Text style={field.title}>{profile?.first_name?.slice(0, 1)}{profile?.last_name?.slice(0, 1)}</Text></View>
      <Text style={[field.title, { textAlign: 'center' }]}>{profile?.first_name} {profile?.last_name}</Text>
      {!!city && <View style={field.badge}><Text style={field.eyebrow}>{city}</Text></View>}
    </View>
    <Text style={field.heading}>Your exploration so far</Text>
    <FieldNotice error={error} loading={!counts && !error} />
    {counts && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{['Memories saved', 'Daily quests completed', 'Curator quests solved', 'Notes shared'].map((label, index) => <View key={label} style={[field.card, { width: '47%', flexGrow: 1, backgroundColor: ['#f7e9db', '#ebeee3', '#eee9f5', '#fce8df'][index] }]}><Text style={field.title}>{counts[index]}</Text><Text style={field.caption}>{label}</Text></View>)}</View>}
    <View style={{ gap: 14 }}><Text style={field.heading}>What draws you out</Text><View style={field.chips}>{profile?.interests.map(interest => <View key={interest} style={field.chip}><Text style={field.body}>{interestLabels[interest] || interest}</Text></View>)}</View></View>
    <View style={field.card}><Text style={field.heading}>Keep exploring</Text><Text style={field.body}>Pick up an unfinished quest or revisit the moments you saved.</Text><FieldButton label="Past quests" secondary onPress={() => router.push('/explore')} /><FieldButton label="My memories" secondary onPress={() => router.push('/library')} /></View>
    <FieldButton label="Sign out" secondary busy={signingOut} onPress={() => void signOut()} />
  </FieldPage>;
}
