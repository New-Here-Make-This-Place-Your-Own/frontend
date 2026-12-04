import { useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import { DailyQuest } from '@/lib/backend';
import { timeRemaining } from '@/lib/journal';
import { tap } from '@/lib/haptics';
import { CATEGORY_ICONS } from './Stickers';
import { Squish } from './FieldUI';
import { ArrowButton } from './Glow';
import { categoryKey, categoryOf, fonts, motion, palette, radii, type } from '@/theme/pop';

const HEIGHT = 312;

/**
 * Today's quests as a two-sided card. Flipping (button, dots or a sideways
 * swipe) turns the card over in 3D to reveal the next quest; the card peeking
 * out behind it takes the colour of the one after that.
 */
export function QuestDeck({ quests, now, onStart }: { quests: DailyQuest[]; now: number; onStart: (quest: DailyQuest) => void }) {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [faces, setFaces] = useState<[number, number]>([0, Math.min(1, quests.length - 1)]);
  const [turns, setTurns] = useState(0);
  const rotation = useSharedValue(0);
  const lift = useSharedValue(0);
  const count = quests.length;

  const flipTo = (target: number) => {
    if (count < 2 || target === current) return;
    tap();
    const hidden = turns % 2 === 0 ? 1 : 0; // the face currently turned away
    setFaces(f => (hidden === 1 ? [f[0], target] : [target, f[1]]));
    const next = turns + 1;
    setTurns(next); setCurrent(target);
    if (reduced) { rotation.set(next * 180); return; }
    rotation.set(withSpring(next * 180, motion.flip));
    lift.set(withSequence(withTiming(1, { duration: 220 }), withSpring(0, motion.flip)));
  };
  const flipNext = () => flipTo((current + 1) % count);
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
    onPanResponderRelease: (_e, g) => { if (Math.abs(g.dx) > 48) flipNext(); },
  });

  const deck = useAnimatedStyle(() => ({ transform: [{ scale: 1 - lift.get() * 0.04 }, { translateY: -lift.get() * 6 }] }));
  const front = useAnimatedStyle(() => ({ transform: [{ perspective: 1400 }, { rotateY: `${rotation.get()}deg` }] }));
  const back = useAnimatedStyle(() => ({ transform: [{ perspective: 1400 }, { rotateY: `${rotation.get() + 180}deg` }] }));
  const peek = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(lift.get(), [0, 1], [5, 9])}deg` }] }));
  const behind = categoryOf(quests[(current + 1) % count]?.category);

  return <View style={{ gap: 14 }}>
    <View style={styles.titleRow}>
      <Text accessibilityRole="header" style={type.heading}>Today’s quests</Text>
      {count > 1 && <View style={styles.dots}>
        {quests.map((q, i) => <Squish key={q.id} label={`Quest ${i + 1} of ${count}`} selected={i === current} onPress={() => flipTo(i)} style={[styles.dot, i === current && styles.dotOn]}><View /></Squish>)}
      </View>}
    </View>
    <Animated.View style={[{ height: HEIGHT }, deck]} {...pan.panHandlers}>
      {count > 1 && <Animated.View style={[styles.peek, peek]}><LinearGradient colors={behind.tile} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /></Animated.View>}
      <Animated.View style={[styles.face, front]} pointerEvents={turns % 2 === 0 ? 'auto' : 'none'} importantForAccessibility={turns % 2 === 0 ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={turns % 2 !== 0}>
        <QuestFace quest={quests[faces[0]]} now={now} onStart={onStart} onNext={count > 1 ? flipNext : undefined} />
      </Animated.View>
      {count > 1 && <Animated.View style={[styles.face, back]} pointerEvents={turns % 2 === 1 ? 'auto' : 'none'} importantForAccessibility={turns % 2 === 1 ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={turns % 2 !== 1}>
        <QuestFace quest={quests[faces[1]]} now={now} onStart={onStart} onNext={flipNext} />
      </Animated.View>}
    </Animated.View>
  </View>;
}

function QuestFace({ quest, now, onStart, onNext }: { quest: DailyQuest; now: number; onStart: (q: DailyQuest) => void; onNext?: () => void }) {
  const tone = categoryOf(quest.category);
  const Icon = CATEGORY_ICONS[categoryKey(quest.category)];
  const done = quest.status === 'completed';
  return <LinearGradient colors={tone.tile} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
    <View style={styles.iconTile}><Icon size={34} color={tone.ink} strokeWidth={1.8} /></View>
    <View style={styles.tags}>
      <View style={styles.tag}><Text style={[type.label, { color: tone.ink, fontSize: 13 }]}>{tone.label}</Text></View>
      <View style={[styles.tag, { backgroundColor: 'rgba(255,255,255,0.6)' }]}><Text style={[type.label, { color: palette.ink }]}>{done ? 'Done' : timeRemaining(quest.expires_at, now)}</Text></View>
    </View>
    <Text style={styles.prompt} numberOfLines={4}>{quest.prompt}</Text>
    <View style={styles.actions}>
      {done
        ? <View style={styles.done}><Check size={18} color={palette.leaf} strokeWidth={3} /><Text style={[type.label, { color: palette.leaf, fontSize: 14 }]}>Stamped</Text></View>
        : <ArrowButton compact label="I’m on it" onPress={() => onStart(quest)} />}
      {onNext && <Squish label="Flip to the next quest" onPress={onNext} style={styles.next}><Text style={[type.label, { color: palette.ink, fontSize: 14 }]}>Flip to next</Text></Squish>}
    </View>
  </LinearGradient>;
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D9D5E8' },
  dotOn: { width: 22, backgroundColor: palette.ink },
  peek: { position: 'absolute', left: 26, right: -4, top: 12, height: HEIGHT - 16, borderRadius: radii.lg + 4, overflow: 'hidden' },
  face: { position: 'absolute', left: 0, right: 0, top: 0, height: HEIGHT, backfaceVisibility: 'hidden', borderRadius: radii.lg + 4, shadowColor: palette.ink, shadowOffset: { width: 0, height: 14 }, shadowOpacity: 0.08, shadowRadius: 26, elevation: 5 },
  card: { flex: 1, borderRadius: radii.lg + 4, padding: 20, justifyContent: 'space-between', overflow: 'hidden' },
  iconTile: { position: 'absolute', right: 16, top: 14, width: 72, height: 72, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.65)', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '8deg' }] },
  tags: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', paddingRight: 84 },
  tag: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radii.pill, backgroundColor: palette.white },
  prompt: { fontFamily: fonts.heavy, fontSize: 24, lineHeight: 29, letterSpacing: -0.6, color: palette.ink },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  next: { height: 52, paddingHorizontal: 16, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.7)', justifyContent: 'center' },
  done: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: palette.white, paddingHorizontal: 16, height: 52, borderRadius: radii.pill },
});
