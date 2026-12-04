import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Share2 } from 'lucide-react-native';
import { FieldButton } from './FieldUI';
import { celebrate } from '@/lib/haptics';
import { categoryOf, palette, radii, type } from '@/theme/pop';

const CONFETTI = [palette.coral, palette.sunshine, palette.lagoon, palette.hibiscus, palette.ultraviolet, palette.leaf];

/** Full-screen "you found it" moment: a postcard that drops in with confetti and can be shared. */
export function CompletionPostcard({ photoUri, prompt, caption, cityName, category, ghost, onDone }: {
  photoUri: string; prompt: string; caption?: string; cityName?: string; category?: string | null; ghost: boolean; onDone: () => void;
}) {
  const card = useRef<View>(null);
  const [sharing, setSharing] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const tone = categoryOf(category);
  const drop = useSharedValue(0);
  useEffect(() => {
    celebrate();
    drop.value = withSpring(1, { damping: 11, stiffness: 140 });
    if (Platform.OS !== 'web') void Sharing.isAvailableAsync().then(setCanShare).catch(() => setCanShare(false));
  }, [drop]);
  const cardStyle = useAnimatedStyle(() => ({ opacity: drop.value, transform: [{ translateY: (1 - drop.value) * 60 }, { rotate: `${(1 - drop.value) * -8 - 2}deg` }, { scale: 0.9 + drop.value * 0.1 }] }));
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  async function share() {
    setSharing(true);
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your postcard' });
    } catch { /* the share sheet was dismissed or capture is unavailable */ }
    finally { setSharing(false); }
  }

  return <Modal visible animationType="fade" onRequestClose={onDone}>
    <LinearGradient colors={[tone.tint, palette.paper]} style={styles.screen}>
      <Confetti />
      <Animated.Text entering={FadeIn.delay(150)} style={[type.hero, { textAlign: 'center' }]}>You found it</Animated.Text>
      <Animated.View style={[styles.cardWrap, cardStyle]}>
        <View ref={card} collapsable={false} style={styles.card}>
          <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" accessibilityLabel="Your photo" />
          <View style={styles.cardBody}>
            <Text style={[type.heading, { fontSize: 20, lineHeight: 25 }]} numberOfLines={3}>{caption || prompt}</Text>
            <View style={styles.footer}>
              <Text style={type.small}>{cityName ? `${cityName} · ` : ''}{date}</Text>
              <View style={[styles.stamp, { borderColor: tone.hue }]}><Text style={[type.label, { color: tone.ink, fontSize: 10 }]}>NEW HERE</Text></View>
            </View>
          </View>
        </View>
      </Animated.View>
      <Animated.Text entering={FadeIn.delay(500)} style={[type.body, { textAlign: 'center' }]}>
        {ghost ? 'Your Ghost Note is waiting for the next explorer.' : 'Saved to your memories. Your map just got a little brighter.'}
      </Animated.Text>
      <View style={styles.actions}>
        {canShare && <FieldButton label="Share postcard" tone="ink" busy={sharing} icon={<Share2 size={18} color={palette.white} />} onPress={() => void share()} />}
        <FieldButton label="Done" secondary onPress={onDone} />
      </View>
    </LinearGradient>
  </Modal>;
}

function Confetti() {
  const { width } = useWindowDimensions();
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    {Array.from({ length: 28 }, (_, i) => <Piece key={i} index={i} width={width} />)}
  </View>;
}

function Piece({ index, width }: { index: number; width: number }) {
  const fall = useSharedValue(0);
  const seed = (index * 9301 + 49297) % 233280 / 233280;
  useEffect(() => { fall.value = withDelay(index * 25, withTiming(1, { duration: 1100 + seed * 700, easing: Easing.out(Easing.quad) })); }, [fall, index, seed]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - fall.value * 0.9,
    transform: [{ translateX: (seed - 0.5) * 120 * fall.value }, { translateY: fall.value * (420 + seed * 240) }, { rotate: `${fall.value * (seed > 0.5 ? 540 : -540)}deg` }],
  }));
  const size = 8 + seed * 8;
  return <Animated.View style={[{ position: 'absolute', top: -20, left: seed * width, width: size, height: size * (index % 3 === 0 ? 1 : 0.45), borderRadius: index % 3 === 0 ? size : 2, backgroundColor: CONFETTI[index % CONFETTI.length] }, style]} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 },
  cardWrap: { width: '100%', maxWidth: 340 },
  card: { backgroundColor: palette.white, borderRadius: radii.md, padding: 12, paddingBottom: 16, shadowColor: '#5b3a1e', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.18, shadowRadius: 24, elevation: 10 },
  photo: { width: '100%', aspectRatio: 4 / 5, borderRadius: 10 },
  cardBody: { paddingTop: 14, paddingHorizontal: 4, gap: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stamp: { borderWidth: 2, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, transform: [{ rotate: '-6deg' }] },
  actions: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' },
});
