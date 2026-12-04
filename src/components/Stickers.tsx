import { useEffect } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Camera, Compass, Ghost, Landmark, Leaf, Music, Palette, ShoppingBasket, KeyRound, LucideIcon } from 'lucide-react-native';
import { CategoryKey, categoryOf, palette } from '@/theme/pop';

const ICONS: Record<CategoryKey, LucideIcon> = {
  architecture: Landmark, food: ShoppingBasket, nature: Leaf, art: Palette, culture: Music,
  history: KeyRound, sensory: Camera, default: Compass,
};

/** A round category sticker: the category's hue as a disc with its icon in white. */
export function CategorySticker({ category, size = 44, ghost = false, style }: { category?: string | null; size?: number; ghost?: boolean; style?: StyleProp<ViewStyle> }) {
  const tone = categoryOf(category);
  const Icon = ghost ? Ghost : ICONS[(Object.keys(ICONS) as CategoryKey[]).find(k => categoryOf(k) === tone) ?? 'default'];
  return <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: ghost ? palette.ultraviolet : tone.hue, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: palette.white }, style]}>
    <Icon size={size * 0.46} color={tone.hue === palette.sunshine && !ghost ? palette.ink : palette.white} strokeWidth={2.2} />
  </View>;
}

/** A sticker that floats gently, used on hero screens. */
export function FloatingSticker({ category, size, delay = 0, tilt = 0, style }: { category: CategoryKey; size: number; delay?: number; tilt?: number; style?: StyleProp<ViewStyle> }) {
  const bob = useSharedValue(0);
  useEffect(() => {
    bob.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.sin) })), -1));
  }, [bob, delay]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value * -8 }, { rotate: `${tilt + bob.value * 4}deg` }] }));
  return <Animated.View style={[{ position: 'absolute' }, style, animated]}><CategorySticker category={category} size={size} /></Animated.View>;
}
