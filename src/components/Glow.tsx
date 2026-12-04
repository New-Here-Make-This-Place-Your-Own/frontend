import { PropsWithChildren, ReactNode, useEffect, useId } from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { ArrowRight } from 'lucide-react-native';
import { Squish } from './FieldUI';
import { fonts, motion, palette, radii, type } from '@/theme/pop';

/** A soft blurred colour glow that drifts slowly. Drawn as a radial gradient, so it works on every platform. */
export function GlowBlob({ color, size, style, delay = 0, drift = 14, opacity = 0.7 }: { color: string; size: number; style?: StyleProp<ViewStyle>; delay?: number; drift?: number; opacity?: number }) {
  const id = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    t.set(withDelay(delay, withRepeat(withSequence(
      withTiming(1, { duration: 4500, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: 4500, easing: Easing.inOut(Easing.sin) })), -1)));
  }, [t, delay, reduced]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateX: t.get() * drift }, { translateY: t.get() * -drift }, { scale: 1 + t.get() * 0.08 }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, style, animated]}>
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id={`g${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset="0.45" stopColor={color} stopOpacity={opacity * 0.6} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#g${id})`} />
    </Svg>
  </Animated.View>;
}

/** Content that rises into place when the screen appears, staggered by `index`. */
export function Rise({ index = 0, style, children }: PropsWithChildren<{ index?: number; style?: StyleProp<ViewStyle> }>) {
  const reduced = useReducedMotion();
  return <Animated.View style={style} entering={reduced ? undefined : FadeInDown.delay(index * motion.enter.stagger).duration(motion.enter.duration).springify().damping(16)}>{children}</Animated.View>;
}

/** A gentle up-and-down float for decorative chips. */
export function Float({ delay = 0, distance = 7, style, children }: PropsWithChildren<{ delay?: number; distance?: number; style?: StyleProp<ViewStyle> }>) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    t.set(withDelay(delay, withRepeat(withSequence(
      withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.sin) })), -1)));
  }, [t, delay, reduced]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: t.get() * -distance }] }));
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

/** The two-tone headline: a soft grey lead-in and a heavy ink finish. */
export function TwoTone({ lead, strong, after, size = 30, style, highlight = false }: { lead?: string; strong: string; after?: string; size?: number; style?: StyleProp<TextStyle>; highlight?: boolean }) {
  return <Text accessibilityRole="header" style={[styles.headline, { fontSize: size, lineHeight: Math.round(size * 1.18), letterSpacing: -size * 0.03 }, style]}>
    {!!lead && <Text style={styles.lead}>{lead} </Text>}
    <Text style={highlight ? styles.highlight : styles.strong}>{highlight ? ` ${strong} ` : strong}</Text>
    {!!after && <Text style={styles.strong}> {after}</Text>}
  </Text>;
}

/** The primary call to action: an ink pill with a white arrow disc. */
export function ArrowButton({ label, onPress, disabled, busy, tone = 'ink', compact = false }: { label: string; onPress: () => void; disabled?: boolean; busy?: boolean; tone?: 'ink' | 'violet'; compact?: boolean }) {
  const background = tone === 'violet' ? palette.violet600 : palette.ink;
  return <Squish label={label} onPress={onPress} disabled={disabled || busy} style={[styles.arrow, compact && styles.arrowCompact, { backgroundColor: background }, (disabled || busy) && { opacity: 0.5 }]}>
    <Text style={styles.arrowLabel}>{busy ? 'One moment…' : label}</Text>
    <View style={[styles.arrowDisc, compact && { width: 40, height: 40 }]}><ArrowRight size={20} color={palette.ink} strokeWidth={2.4} /></View>
  </Squish>;
}

/** A row of filter chips; the selected one turns ink. */
export function FilterChips<T extends string>({ options, value, onChange }: { options: readonly (readonly [T, string])[]; value: T; onChange: (value: T) => void }) {
  return <View style={styles.chips} accessibilityRole="tablist">
    {options.map(([id, label]) => {
      const on = id === value;
      return <Squish key={id} label={label} selected={on} onPress={() => onChange(id)} style={[styles.chip, on && styles.chipOn]}>
        <Text style={[styles.chipLabel, on && { color: palette.white }]}>{label}</Text>
      </Squish>;
    })}
  </View>;
}

/** A soft white surface card. */
export function Surface({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  headline: { fontFamily: fonts.heavy, color: palette.ink },
  lead: { fontFamily: fonts.medium, color: palette.inkMuted },
  strong: { fontFamily: fonts.heavy, color: palette.ink },
  highlight: { fontFamily: fonts.heavy, color: palette.white, backgroundColor: palette.violet, borderRadius: 10, overflow: 'hidden' },
  arrow: { minHeight: 60, borderRadius: radii.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, paddingLeft: 26, paddingRight: 8, alignSelf: 'stretch' },
  arrowCompact: { minHeight: 52, paddingLeft: 22, paddingRight: 6, alignSelf: 'flex-start' },
  arrowLabel: { ...type.button, fontSize: 16 },
  arrowDisc: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 15, borderRadius: radii.pill, backgroundColor: palette.white, justifyContent: 'center', shadowColor: palette.ink, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 1 },
  chipOn: { backgroundColor: palette.ink },
  chipLabel: { fontFamily: fonts.bold, fontSize: 13, color: palette.ink },
  surface: { backgroundColor: palette.white, borderRadius: radii.lg, padding: 18, gap: 12, shadowColor: palette.ink, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 22, elevation: 2 },
});
