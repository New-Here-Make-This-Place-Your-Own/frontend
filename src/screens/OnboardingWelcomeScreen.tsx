import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { FormPage } from '@/components/FormPage';
import { PrimaryButton } from '@/components/PrimaryButton';
import { CategorySticker, FloatingSticker } from '@/components/Stickers';
import { categories, palette, radii, type } from '@/theme/pop';

const STEPS = [
  { title: 'Wander', body: 'Two small prompts every morning nudge you down streets you usually skip.', category: 'nature' },
  { title: 'Capture', body: 'Snap a photo where you are. It becomes a postcard in your memories.', category: 'sensory' },
  { title: 'Reveal', body: 'Each place you find clears the fog and paints your city map in colour.', category: 'art' },
] as const;

export function OnboardingWelcomeScreen() {
  return <FormPage variant="entry" contentStyle={{ gap: 24 }}>
    <LinearGradient colors={[palette.night, palette.ultraviolet]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <FloatingSticker category="food" size={48} tilt={-10} style={{ top: 24, right: 24 }} />
      <FloatingSticker category="architecture" size={40} delay={500} tilt={8} style={{ top: 92, right: 86 }} />
      <Text style={[type.label, { color: palette.sunshine }]}>Welcome to New Here</Text>
      <Text accessibilityRole="header" style={[type.hero, { color: palette.white, maxWidth: 260 }]}>Make this place your own.</Text>
      <Text style={[type.body, { color: '#E6E2FB' }]}>Small reasons to wander, notice and remember.</Text>
    </LinearGradient>
    <View style={{ gap: 12 }}>{STEPS.map(step => <View key={step.title} style={[styles.step, { backgroundColor: categories[step.category].tint }]}>
      <CategorySticker category={step.category} size={44} />
      <View style={{ flex: 1, gap: 4 }}><Text style={[type.heading, { fontSize: 20, color: categories[step.category].ink }]}>{step.title}</Text><Text style={type.body}>{step.body}</Text></View>
    </View>)}</View>
    <View style={styles.note}>
      <CategorySticker ghost size={36} />
      <Text style={[type.body, { flex: 1 }]}>Now and then you will find a Ghost Note: a few words a stranger left behind at the same spot.</Text>
    </View>
    <PrimaryButton variant="entry" label="Continue" onPress={() => router.push('/(onboarding)/personalize')} icon={<ArrowRight size={18} color={palette.white} />} />
  </FormPage>;
}
const styles = StyleSheet.create({
  hero: { borderRadius: radii.lg, padding: 24, paddingTop: 120, gap: 10, overflow: 'hidden' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radii.lg },
  note: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: radii.lg, backgroundColor: palette.white },
});
