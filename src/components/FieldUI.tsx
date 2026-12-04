import { PropsWithChildren, ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { glow, motion, palette, radii, type } from '@/theme/pop';
import { tap } from '@/lib/haptics';

export function FieldPage({ title, action, children, background = palette.paper }: PropsWithChildren<{ title: ReactNode; action?: ReactNode; background?: string }>) {
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: background }}><ScrollView contentContainerStyle={field.page}>
    <StatusBar style="dark" />
    <View style={field.header}>{typeof title === 'string' ? !!title && <Text accessibilityRole="header" style={field.brand}>{title}</Text> : title}{action}</View>
    {children}
  </ScrollView></SafeAreaView>;
}

/** A pressable that squishes on touch with a spring and a light haptic tick. */
export function Squish({ onPress, disabled, style, children, label, selected }: PropsWithChildren<{ onPress: () => void; disabled?: boolean; style?: StyleProp<ViewStyle>; label?: string; selected?: boolean }>) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled, selected }} disabled={disabled}
    onPressIn={() => scale.set(withSpring(0.95, motion.press))} onPressOut={() => scale.set(withSpring(1, motion.press))}
    onPress={() => { tap(); onPress(); }}>
    <Animated.View style={[style, animated]}>{children}</Animated.View>
  </Pressable>;
}

type ButtonTone = 'primary' | 'secondary' | 'light' | 'ink';
export function FieldButton({ label, onPress, secondary = false, tone, disabled = false, busy = false, icon, wide = false }: { label: string; onPress: () => void; secondary?: boolean; tone?: ButtonTone; disabled?: boolean; busy?: boolean; icon?: ReactNode; wide?: boolean }) {
  const t: ButtonTone = tone ?? (secondary ? 'secondary' : 'primary');
  const fg = t === 'primary' || t === 'ink' ? palette.white : palette.ink;
  return <Squish label={label} disabled={disabled || busy} onPress={onPress} style={[field.button, field[t], t === 'primary' && glow(palette.violet, 0.18), wide && { alignSelf: 'stretch' }, (disabled || busy) && { opacity: .5 }]}>
    {busy ? <ActivityIndicator color={fg} /> : <>{icon}<Text style={[type.button, { color: fg }]}>{label}</Text></>}
  </Squish>;
}

export function Pill({ label, color = palette.ink, background = palette.white }: { label: string; color?: string; background?: string }) {
  return <View style={[field.pill, { backgroundColor: background }]}><Text style={[type.label, { color }]}>{label}</Text></View>;
}

export function FieldNotice({ error, loading, empty, retry }: { error?: string; loading?: boolean; empty?: string; retry?: () => void }) {
  if (error) return <View style={field.notice}><Text accessibilityRole="alert" style={field.error}>{error}</Text>{retry && <FieldButton label="Try again" onPress={retry} secondary />}</View>;
  if (loading) return <View style={field.skeletonWrap} accessibilityLabel="Loading"><View style={field.skeleton} /><View style={[field.skeleton, { width: '60%' }]} /></View>;
  if (empty) return <View style={field.notice}><Text style={type.body}>{empty}</Text></View>;
  return null;
}

export const field = StyleSheet.create({
  page: { width: '100%', alignSelf: 'center', flexGrow: 1, maxWidth: 560, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 136, gap: 22 },
  header: { minHeight: 56, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  brand: type.title,
  title: type.title,
  heading: type.heading,
  body: type.body,
  caption: type.small,
  eyebrow: type.label,
  card: { backgroundColor: palette.card, borderRadius: radii.lg, padding: 20, gap: 14, ...glow(palette.ink, 0.05) },
  button: { flexDirection: 'row', gap: 8, paddingHorizontal: 22, paddingVertical: 14, minHeight: 52, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', maxWidth: '100%' },
  primary: { backgroundColor: palette.ink },
  secondary: { backgroundColor: palette.white, ...glow(palette.ink, 0.05) },
  light: { backgroundColor: 'rgba(255,255,255,0.75)' },
  ink: { backgroundColor: palette.ink },
  pill: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: radii.pill, alignSelf: 'flex-start', maxWidth: '100%' },
  badge: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: radii.pill, backgroundColor: palette.white, alignSelf: 'flex-start' },
  notice: { padding: 20, backgroundColor: palette.white, borderRadius: radii.lg, gap: 12, ...glow(palette.ink, 0.04) },
  error: { ...type.body, color: palette.coral700 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 42, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.pill, backgroundColor: palette.white, borderWidth: 1.5, borderColor: palette.line, justifyContent: 'center' },
  chipActive: { backgroundColor: palette.ink, borderColor: palette.ink },
  skeletonWrap: { gap: 10, padding: 4 },
  skeleton: { height: 18, borderRadius: 9, backgroundColor: palette.mist, width: '100%' },
});
