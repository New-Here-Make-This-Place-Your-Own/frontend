import { useEffect, useId } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop, Text as SvgText, TextPath } from 'react-native-svg';
import { Camera, Compass, Ghost, Landmark, Leaf, Music, Palette, ShoppingBasket, KeyRound, LucideIcon } from 'lucide-react-native';
import { CategoryKey, categoryKey, categoryOf, fonts, palette } from '@/theme/pop';

export const CATEGORY_ICONS: Record<CategoryKey, LucideIcon> = {
  architecture: Landmark, food: ShoppingBasket, nature: Leaf, art: Palette, culture: Music,
  history: KeyRound, sensory: Camera, default: Compass,
};

/** A round category sticker: the category's pastel tile with its icon in the category ink. */
export function CategorySticker({ category, size = 44, ghost = false, style }: { category?: string | null; size?: number; ghost?: boolean; style?: StyleProp<ViewStyle> }) {
  const tone = ghost ? { tile: ['#F4F1FF', '#DED6FF'] as const, ink: palette.violet700 } : categoryOf(category);
  const Icon = ghost ? Ghost : CATEGORY_ICONS[categoryKey(category)];
  return <LinearGradient colors={tone.tile} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }, style]}>
    <Icon size={size * 0.46} color={tone.ink} strokeWidth={2.1} />
  </LinearGradient>;
}

/** A glossy passport stamp for a category. `drop` animates it in with an overshoot. */
export function CategoryStamp({ category, size = 136, label, drop = false, delay = 350, style }: { category?: string | null; size?: number; label?: string; drop?: boolean; delay?: number; style?: StyleProp<ViewStyle> }) {
  const id = useId().replace(/:/g, '');
  const tone = categoryOf(category);
  const Icon = CATEGORY_ICONS[categoryKey(category)];
  const reduced = useReducedMotion();
  const t = useSharedValue(drop && !reduced ? 0 : 1);
  useEffect(() => { if (drop && !reduced) t.set(withDelay(delay, withSpring(1, { damping: 9, stiffness: 160 }))); }, [drop, reduced, delay, t]);
  const animated = useAnimatedStyle(() => ({ opacity: Math.min(1, t.get() * 1.5), transform: [{ scale: 2.2 - 1.2 * t.get() }, { rotate: `${-25 + 35 * t.get()}deg` }] }));
  const ring = (label ?? `${tone.label} · New Here ·`).toUpperCase();
  return <Animated.View style={[{ width: size, height: size }, style, animated]}>
    <Svg width={size} height={size} viewBox="0 0 140 140">
      <Defs>
        <RadialGradient id={`s${id}`} cx="35%" cy="30%" r="80%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.35" stopColor={tone.tile[1]} />
          <Stop offset="1" stopColor={tone.hue} />
        </RadialGradient>
        <Path id={`r${id}`} d="M70 70 m -50 0 a 50 50 0 1 1 100 0 a 50 50 0 1 1 -100 0" />
      </Defs>
      <Circle cx={70} cy={70} r={66} fill={`url(#s${id})`} />
      <Circle cx={70} cy={70} r={59} fill="none" stroke="#FFFFFF" strokeWidth={1.5} strokeDasharray="3 4" />
      <SvgText fontFamily={fonts.heavy} fontSize={10} letterSpacing={2} fill={tone.ink}>
        <TextPath href={`#r${id}`}>{ring}</TextPath>
      </SvgText>
    </Svg>
    <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={size * 0.3} color={tone.ink} strokeWidth={2.2} />
    </View>
  </Animated.View>;
}
