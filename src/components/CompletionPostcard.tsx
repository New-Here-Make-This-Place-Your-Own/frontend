import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Share2 } from 'lucide-react-native';
import { FieldButton } from './FieldUI';
import { ArrowButton, GlowBlob } from './Glow';
import { CategoryStamp } from './Stickers';
import { celebrate } from '@/lib/haptics';
import { categoryOf, fonts, palette, type } from '@/theme/pop';

const CONFETTI = [palette.violet, palette.peach, palette.mint, palette.sky, palette.sunshine, '#FF5FA2'];

/** The "Stamped." moment: the photo lands as a polaroid, the category stamp drops on with a thud, confetti drifts down. */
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
    drop.set(withSpring(1, { damping: 11, stiffness: 140 }));
    if (Platform.OS !== 'web') void Sharing.isAvailableAsync().then(setCanShare).catch(() => setCanShare(false));
  }, [drop]);
  const cardStyle = useAnimatedStyle(() => ({ opacity: drop.get(), transform: [{ translateY: (1 - drop.get()) * 60 }, { rotate: `${(1 - drop.get()) * -10 - 5}deg` }, { scale: 0.9 + drop.get() * 0.1 }] }));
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
    <View style={styles.screen}>
      <GlowBlob color="#C7B9FF" size={300} style={{ left: -30, top: 60 }} />
      <GlowBlob color="#FFC3A8" size={260} delay={600} style={{ right: -40, top: 200 }} />
      <GlowBlob color="#A6EFCD" size={220} delay={1200} style={{ left: '25%', top: 320 }} />
      <Confetti />
      <View style={styles.stage}>
        <Animated.View style={[styles.cardWrap, cardStyle]}>
          <View ref={card} collapsable={false} style={styles.card}>
            <Image source={{ uri: photoUri }} style={styles.photo} contentFit="cover" accessibilityLabel="Your photo" />
            <View style={styles.cardBody}>
              <Text style={[type.heading, { fontSize: 16, lineHeight: 21 }]} numberOfLines={2}>{caption || prompt}</Text>
              <Text style={[type.small, { fontSize: 12 }]}>{cityName ? `${cityName} · ` : ''}{date}</Text>
            </View>
          </View>
        </Animated.View>
        <CategoryStamp category={category} size={124} drop delay={420} label={`${tone.label} · ${cityName ?? 'New Here'} ·`} style={styles.stamp} />
      </View>
      <Animated.Text entering={FadeIn.delay(300)} accessibilityRole="header" style={styles.title}>Stamped.</Animated.Text>
      <Animated.Text entering={FadeIn.delay(550)} style={[type.body, { textAlign: 'center', maxWidth: 300 }]}>
        {ghost ? 'Your Ghost Note is waiting for the next explorer, and a new corner of your map just cleared.' : 'A new corner of your map just cleared. It’s saved in your journal.'}
      </Animated.Text>
      <View style={styles.actions}>
        <ArrowButton label="Watch the mist lift" onPress={() => { onDone(); router.navigate('/map'); }} />
        <View style={styles.row}>
          {canShare && <FieldButton label="Share" secondary busy={sharing} icon={<Share2 size={18} color={palette.ink} />} onPress={() => void share()} />}
          <FieldButton label="Back to today" secondary onPress={onDone} />
        </View>
      </View>
    </View>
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
  useEffect(() => { fall.set(withDelay(index * 25, withTiming(1, { duration: 1400 + seed * 900, easing: Easing.out(Easing.quad) }))); }, [fall, index, seed]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - fall.get() * 0.9,
    transform: [{ translateX: (seed - 0.5) * 120 * fall.get() }, { translateY: fall.get() * (420 + seed * 240) }, { rotate: `${fall.get() * (seed > 0.5 ? 540 : -540)}deg` }],
  }));
  const size = 8 + seed * 8;
  return <Animated.View style={[{ position: 'absolute', top: -20, left: seed * width, width: size, height: size * (index % 3 === 0 ? 1 : 0.45), borderRadius: index % 3 === 0 ? size : 2, backgroundColor: CONFETTI[index % CONFETTI.length] }, style]} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 18, backgroundColor: palette.paper, overflow: 'hidden' },
  stage: { width: 290, height: 330, marginBottom: 6 },
  cardWrap: { position: 'absolute', left: 10, top: 0, width: 230 },
  card: { backgroundColor: palette.white, borderRadius: 18, padding: 12, paddingBottom: 14, shadowColor: palette.ink, shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.14, shadowRadius: 30, elevation: 10 },
  photo: { width: '100%', aspectRatio: 0.95, borderRadius: 10 },
  cardBody: { paddingTop: 12, paddingHorizontal: 2, gap: 4 },
  stamp: { position: 'absolute', right: -6, bottom: 0 },
  title: { fontFamily: fonts.heavy, fontSize: 44, lineHeight: 48, letterSpacing: -1.4, color: palette.ink, textAlign: 'center' },
  actions: { width: '100%', maxWidth: 400, gap: 10, marginTop: 8 },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'center', flexWrap: 'wrap' },
});
