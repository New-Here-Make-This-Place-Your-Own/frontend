import { useEffect, useId } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Animated, { Easing, SharedValue, useAnimatedProps, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';
import { palette } from '@/theme/pop';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const C = 120; // centre of the 240 × 240 drawing
const R = 78; // globe radius
const TILT = (-18 * Math.PI) / 180;

/**
 * The pulsing atlas: New Here's signature visual. A glossy globe slowly
 * turns, its pins pulse, rings ripple outwards and a little explorer circles
 * it. Everything holds still when the system asks for reduced motion.
 */
export function Atlas({ size = 240, style, still = false }: { size?: number; style?: StyleProp<ViewStyle>; still?: boolean }) {
  const id = useId().replace(/:/g, '');
  const reduced = useReducedMotion() || still;
  const spin = useSharedValue(0.15);
  const pulse = useSharedValue(0.3);
  const orbit = useSharedValue(0.1);
  useEffect(() => {
    if (reduced) return;
    spin.set(withRepeat(withTiming(1.15, { duration: 9000, easing: Easing.linear }), -1, false));
    pulse.set(withRepeat(withTiming(1.3, { duration: 3000, easing: Easing.out(Easing.quad) }), -1, false));
    orbit.set(withRepeat(withTiming(1.1, { duration: 10000, easing: Easing.linear }), -1, false));
  }, [reduced, spin, pulse, orbit]);

  const m0 = useMeridian(spin, 0), m1 = useMeridian(spin, 0.25), m2 = useMeridian(spin, 0.5), m3 = useMeridian(spin, 0.75);
  const ring = (offset: number) => {
    'worklet';
    const p = (pulse.get() + offset) % 1;
    return { r: R + 2 + p * 36, opacity: 0.6 * (1 - p) };
  };
  const ringA = useAnimatedProps(() => ring(0));
  const ringB = useAnimatedProps(() => ring(0.5));
  const pinA = useAnimatedProps(() => { const p = pulse.get() % 1; return { r: 5 + p * 10, opacity: 1 - p }; });
  const pinB = useAnimatedProps(() => { const p = (pulse.get() + 0.4) % 1; return { r: 5 + p * 10, opacity: 1 - p }; });
  const explorer = useAnimatedProps(() => {
    const a = 2 * Math.PI * orbit.get();
    const x = 108 * Math.cos(a), y = 30 * Math.sin(a);
    return { cx: C + x * Math.cos(TILT) - y * Math.sin(TILT), cy: C + x * Math.sin(TILT) + y * Math.cos(TILT) };
  });

  return <View style={[{ width: size, height: size }, style]} accessible accessibilityRole="image" accessibilityLabel="A glowing globe slowly turning, with pins and a little explorer circling it">
    <Svg width={size} height={size} viewBox="0 0 240 240">
      <Defs>
        <RadialGradient id={`body${id}`} cx="34%" cy="28%" r="80%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.18" stopColor="#E6DEFF" />
          <Stop offset="0.5" stopColor="#A794FF" />
          <Stop offset="0.82" stopColor={palette.violet} />
          <Stop offset="1" stopColor="#3F25C9" />
        </RadialGradient>
        <RadialGradient id={`halo${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0.55" stopColor="#A794FF" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#A794FF" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`rim${id}`} cx="70%" cy="78%" r="60%">
          <Stop offset="0" stopColor={palette.peach} stopOpacity={0.55} />
          <Stop offset="1" stopColor={palette.peach} stopOpacity={0} />
        </RadialGradient>
        <ClipPath id={`clip${id}`}><Circle cx={C} cy={C} r={R} /></ClipPath>
      </Defs>

      <Circle cx={C} cy={C} r={112} fill={`url(#halo${id})`} />
      <AnimatedCircle cx={C} cy={C} fill="none" stroke="#8B76FF" strokeWidth={2} animatedProps={ringA} />
      <AnimatedCircle cx={C} cy={C} fill="none" stroke="#8B76FF" strokeWidth={2} animatedProps={ringB} />
      <Ellipse cx={C} cy={C} rx={108} ry={30} fill="none" stroke="#C9BDFF" strokeWidth={1.5} strokeDasharray="3 6" transform={`rotate(-18 ${C} ${C})`} />

      <Circle cx={C} cy={C} r={R} fill={`url(#body${id})`} />
      <G clipPath={`url(#clip${id})`}>
        <Path d="M70 70 C 86 58, 108 66, 112 82 C 116 98, 96 104, 92 116 C 88 128, 70 120, 66 104 C 62 90, 60 78, 70 70 Z" fill={palette.mint} opacity={0.55} />
        <Path d="M136 120 C 150 110, 172 116, 176 132 C 180 150, 166 166, 150 170 C 136 172, 130 156, 132 144 C 134 134, 128 126, 136 120 Z" fill="#FFB59A" opacity={0.6} />
        <Path d="M126 58 C 136 52, 150 56, 152 66 C 154 74, 142 78, 134 74 C 126 70, 120 64, 126 58 Z" fill={palette.sky} opacity={0.6} />
        <G fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1.2}>
          <Ellipse cx={C} cy={C} rx={R} ry={22} />
          <Ellipse cx={C} cy={84} rx={68} ry={16} />
          <Ellipse cx={C} cy={156} rx={68} ry={16} />
          <AnimatedEllipse cx={C} cy={C} ry={R} animatedProps={m0} />
          <AnimatedEllipse cx={C} cy={C} ry={R} animatedProps={m1} />
          <AnimatedEllipse cx={C} cy={C} ry={R} animatedProps={m2} />
          <AnimatedEllipse cx={C} cy={C} ry={R} animatedProps={m3} />
        </G>
        <Path d="M86 92 C 100 110, 130 112, 152 140" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeDasharray="2 5" />
        <Circle cx={C} cy={C} r={R} fill={`url(#rim${id})`} />
      </G>
      <Ellipse cx={94} cy={80} rx={24} ry={14} fill="#FFFFFF" opacity={0.45} transform="rotate(-30 94 80)" />

      <AnimatedCircle cx={86} cy={92} fill="none" stroke="#FFFFFF" strokeWidth={2} animatedProps={pinA} />
      <Circle cx={86} cy={92} r={5} fill="#FFFFFF" stroke="#146C40" strokeWidth={2.5} />
      <AnimatedCircle cx={152} cy={140} fill="none" stroke="#FFFFFF" strokeWidth={2} animatedProps={pinB} />
      <Circle cx={152} cy={140} r={5} fill="#FFFFFF" stroke="#A8360A" strokeWidth={2.5} />
      <Circle cx={138} cy={66} r={4} fill="#FFFFFF" stroke="#1A57B5" strokeWidth={2.5} />

      <AnimatedCircle r={9} fill="#FFFFFF" stroke={palette.ink} strokeWidth={2} animatedProps={explorer} />
      <AnimatedCircle r={3.5} fill={palette.violet} animatedProps={explorer} />
    </Svg>
  </View>;
}

function useMeridian(spin: SharedValue<number>, phase: number) {
  return useAnimatedProps(() => ({ rx: R * Math.abs(Math.sin(Math.PI * (spin.get() + phase))) }));
}
