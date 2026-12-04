import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Atlas } from '@/components/Atlas';
import { ArrowButton, Float, GlowBlob, Rise, TwoTone } from '@/components/Glow';
import { fonts, palette, radii, type } from '@/theme/pop';

const CHIPS = [
  { label: 'Hidden cafés', top: 8, left: '6%', delay: 0 },
  { label: 'Painted doors', top: 46, right: '5%', delay: 600 },
  { label: 'Street art', top: 196, left: '3%', delay: 300 },
  { label: 'Market mornings', top: 232, right: '3%', delay: 900 },
  { label: 'Sunset spots', top: 292, left: '16%', delay: 1200 },
] as const;

export function WelcomeScreen() {
  const { height } = useWindowDimensions();
  const stage = Math.min(360, Math.max(280, height * 0.42));
  return <SafeAreaView style={styles.screen}>
    <StatusBar style="dark" />
    <View style={[styles.stage, { height: stage }]}>
      <GlowBlob color="#B9A8FF" size={260} style={{ left: '5%', top: 10 }} />
      <GlowBlob color={palette.peach} size={220} delay={800} style={{ right: '2%', top: 90 }} />
      <GlowBlob color={palette.mint} size={190} delay={1600} style={{ left: '28%', top: 150 }} />
      <Atlas size={Math.min(250, stage * 0.78)} style={{ alignSelf: 'center', marginTop: stage * 0.08 }} />
      {CHIPS.map(c => <Float key={c.label} delay={c.delay} style={[styles.chip, { top: c.top * stage / 340, left: 'left' in c ? c.left : undefined, right: 'right' in c ? c.right : undefined }]}>
        <Text style={styles.chipText}>{c.label}</Text>
      </Float>)}
    </View>
    <View style={styles.copy}>
      <Rise index={0}><Text style={styles.brand}>new here</Text></Rise>
      <Rise index={1}><TwoTone lead="Your city is still" strong="unexplored." after="Let’s fix that." size={32} highlight /></Rise>
      <Rise index={2}><Text style={type.body}>Two small quests a day, each one a reason to wander. Every find clears a little more of your map.</Text></Rise>
      <Rise index={3} style={{ gap: 4, marginTop: 6 }}>
        <ArrowButton label="Start exploring" onPress={() => router.push('/(auth)/signup')} />
        <Pressable accessibilityRole="link" onPress={() => router.push('/(auth)/login')} style={styles.signIn}>
          <Text style={[type.body, { color: palette.ink, fontFamily: fonts.semibold }]}>I already have an account</Text>
        </Pressable>
      </Rise>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.paper, justifyContent: 'space-between' },
  stage: { width: '100%', maxWidth: 480, alignSelf: 'center', marginTop: 12 },
  chip: { position: 'absolute', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.88)', shadowColor: palette.ink, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 14, elevation: 2 },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: palette.ink },
  copy: { paddingHorizontal: 24, paddingBottom: 20, gap: 12, width: '100%', maxWidth: 520, alignSelf: 'center' },
  brand: { fontFamily: fonts.bold, fontSize: 14, color: palette.violet600 },
  signIn: { alignItems: 'center', paddingVertical: 12 },
});
