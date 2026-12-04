import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ArrowUpRight } from 'lucide-react-native';
import { FormPage } from '@/components/FormPage';
import { PrimaryButton } from '@/components/PrimaryButton';
import { FloatingSticker } from '@/components/Stickers';
import { palette, radii, type } from '@/theme/pop';

export function WelcomeScreen() {
  return <FormPage flush>
    <LinearGradient colors={[palette.coral, '#FF8F5E', palette.sunshine]} locations={[0, 0.55, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <FloatingSticker category="food" size={64} tilt={-8} style={{ top: 64, right: 28 }} />
      <FloatingSticker category="nature" size={52} delay={400} tilt={10} style={{ top: 168, right: 110 }} />
      <FloatingSticker category="architecture" size={58} delay={800} tilt={-4} style={{ top: 250, right: 24 }} />
      <FloatingSticker category="art" size={46} delay={1200} tilt={6} style={{ top: 120, left: 36 }} />
      <View style={styles.copy}>
        <Text style={styles.wordmark}>new here</Text>
        <Text accessibilityRole="header" style={styles.title}>Your city isn’t finished yet.</Text>
        <Text style={styles.description}>Two small quests a day and one riddle a week. Go outside, find something new, and watch your map fill with colour.</Text>
      </View>
    </LinearGradient>
    <View style={styles.actions}>
      <PrimaryButton variant="entry" label="Start exploring" onPress={() => router.push('/(auth)/signup')} icon={<ArrowUpRight size={18} color={palette.white} />} />
      <Pressable accessibilityRole="link" onPress={() => router.push('/(auth)/login')} style={styles.signIn}><Text style={[type.body, { color: palette.ink, fontFamily: 'PlusJakartaSans_600SemiBold' }]}>I already have an account</Text></Pressable>
    </View>
  </FormPage>;
}
const styles = StyleSheet.create({
  hero: { minHeight: 600, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, overflow: 'hidden', justifyContent: 'flex-end', paddingBottom: 72 },
  copy: { paddingHorizontal: 24, gap: 14 },
  wordmark: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 22, color: palette.white, marginBottom: 12 },
  title: { ...type.hero, fontSize: 48, lineHeight: 48, color: palette.white, maxWidth: 320 },
  description: { ...type.body, fontSize: 17, lineHeight: 26, color: palette.white, maxWidth: 320 },
  actions: { marginHorizontal: 20, marginTop: -40, padding: 16, gap: 8, borderRadius: radii.lg, backgroundColor: palette.white, shadowColor: '#8A3A1E', shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.16, shadowRadius: 24, elevation: 6, marginBottom: 40 },
  signIn: { alignItems: 'center', paddingVertical: 12 },
});
