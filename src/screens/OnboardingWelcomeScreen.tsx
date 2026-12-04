import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { FormPage } from '@/components/FormPage';
import { CategorySticker } from '@/components/Stickers';
import { Atlas } from '@/components/Atlas';
import { ArrowButton, GlowBlob, Rise, TwoTone } from '@/components/Glow';
import { categories, palette, radii, type } from '@/theme/pop';

const STEPS = [
  { title: 'Wander', body: 'Two small prompts every morning nudge you down streets you usually skip.', category: 'nature' },
  { title: 'Capture', body: 'Snap a photo where you are. It becomes a page in your journal.', category: 'sensory' },
  { title: 'Reveal', body: 'Each place you find clears the mist and paints your city map in colour.', category: 'architecture' },
] as const;

export function OnboardingWelcomeScreen() {
  return <FormPage variant="entry" contentStyle={{ gap: 20 }}>
    <View style={styles.hero}>
      <GlowBlob color="#B9A8FF" size={220} style={{ right: -20, top: -30 }} />
      <GlowBlob color={palette.peach} size={180} delay={700} style={{ left: -30, top: 40 }} />
      <Atlas size={150} style={{ alignSelf: 'center' }} />
      <Rise index={0}><Text style={[type.label, { color: palette.violet600 }]}>Welcome to New Here</Text></Rise>
      <Rise index={1}><TwoTone lead="Make this place" strong="your own." size={30} /></Rise>
      <Rise index={2}><Text style={type.body}>Small reasons to wander, notice and remember.</Text></Rise>
    </View>
    <View style={{ gap: 10 }}>{STEPS.map((step, i) => <Rise key={step.title} index={3 + i}>
      <LinearGradient colors={categories[step.category].tile} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.step}>
        <CategorySticker category={step.category} size={44} style={{ backgroundColor: palette.white }} />
        <View style={{ flex: 1, gap: 2 }}><Text style={[type.heading, { fontSize: 18, color: categories[step.category].ink }]}>{step.title}</Text><Text style={[type.body, { color: palette.inkSoft }]}>{step.body}</Text></View>
      </LinearGradient>
    </Rise>)}</View>
    <Rise index={6} style={styles.note}>
      <CategorySticker ghost size={38} />
      <Text style={[type.body, { flex: 1 }]}>Now and then you will find a Ghost Note: a few words a stranger left behind at the same spot.</Text>
    </Rise>
    <ArrowButton label="Continue" onPress={() => router.push('/(onboarding)/personalize')} />
  </FormPage>;
}
const styles = StyleSheet.create({
  hero: { borderRadius: radii.lg, padding: 22, gap: 8, overflow: 'hidden', backgroundColor: palette.white },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radii.lg },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: radii.lg, backgroundColor: palette.white },
});
