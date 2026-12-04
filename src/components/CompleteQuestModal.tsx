import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Camera, Check, Ghost, Images, Lock, MapPin, X } from 'lucide-react-native';
import { uploadQuestPhoto } from '@/lib/photos';
import { completeQuest, CompletionTarget } from '@/lib/backend';
import { LinearGradient } from 'expo-linear-gradient';
import { FieldButton, Squish } from './FieldUI';
import { ArrowButton, GlowBlob, TwoTone } from './Glow';
import { CompletionPostcard } from './CompletionPostcard';
import { categoryOf, fonts, glow, palette, radii, type } from '@/theme/pop';
import { tap, thud } from '@/lib/haptics';

type Pin = { latitude: number; longitude: number; accuracy: number | null };

/** Camera-first capture: the photo fills the top, with pin, caption and privacy in a sheet below. */
export function CompleteQuestModal({ target, onClose, onCompleted, cityName }: { target: CompletionTarget; onClose: () => void; onCompleted: () => void; cityName?: string }) {
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [caption, setCaption] = useState('');
  const [isGhost, setIsGhost] = useState(false);
  const [pin, setPin] = useState<Pin | null>(null);
  const [locating, setLocating] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const uploadedPath = useRef<string | null>(null);
  const submitting = useRef(false);
  const category = categoryOf(target.kind === 'curator' ? 'history' : target.category);

  async function locate() {
    setLocating(true); setError('');
    try { setPin(await findPin()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to get your location.'); }
    finally { setLocating(false); }
  }
  // Pin the user straight away so the sheet is ready by the time the photo is.
  useEffect(() => {
    let live = true;
    findPin()
      .then(found => { if (live) setPin(found); })
      .catch((err: unknown) => { if (live) setError(err instanceof Error ? err.message : 'Unable to get your location.'); })
      .finally(() => { if (live) setLocating(false); });
    return () => { live = false; };
  }, []);

  async function pick(source: 'camera' | 'library') {
    setError('');
    try {
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], base64: true, quality: 0.8 };
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) throw new Error('Allow camera access to take your photo, or choose one from your gallery.');
      }
      const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (!result.canceled) { thud(); setPhoto(result.assets[0]); uploadedPath.current = null; }
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to open the camera.'); }
  }

  async function submit() {
    if (!photo || !pin || submitting.current) return;
    submitting.current = true; setBusy(true); setError('');
    try {
      if (!uploadedPath.current) {
        if (!photo.base64) throw new Error('Unable to read this photo. Please take another.');
        uploadedPath.current = await uploadQuestPhoto(photo.base64, target);
      }
      await completeQuest(target.kind, target.id, { is_ghost: isGhost, photo_path: uploadedPath.current, caption: caption.trim() || undefined, latitude: pin.latitude, longitude: pin.longitude });
      setDone(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save your memory. Please retry.'); }
    finally { submitting.current = false; setBusy(false); }
  }

  if (done && photo) return <CompletionPostcard photoUri={photo.uri} prompt={target.prompt} caption={caption.trim()} cityName={cityName} category={target.kind === 'curator' ? 'history' : target.category} ghost={isGhost} onDone={onCompleted} />;

  const hasPhoto = !!photo;
  return <Modal visible animationType="slide" presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : undefined} onRequestClose={() => { if (!busy) onClose(); }}>
    <ScrollView style={{ backgroundColor: hasPhoto ? palette.ink : palette.paper }} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" bounces={false}>
      {photo
        ? <View style={styles.photoStage}>
            <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="Your photo" />
            <Pressable accessibilityRole="button" accessibilityLabel="Retake photo" onPress={() => void pick('camera')} style={styles.retake}><Camera size={16} color={palette.ink} /><Text style={[type.label, { color: palette.ink }]}>Retake</Text></Pressable>
          </View>
        : <View style={styles.intro}>
            <GlowBlob color={category.hue} size={240} opacity={0.35} style={{ right: -40, top: -20 }} />
            <GlowBlob color={palette.peach} size={200} opacity={0.3} delay={700} style={{ left: -50, top: 120 }} />
            <Text style={type.body}>{target.prompt}</Text>
            <Squish label="Take a photo" onPress={() => void pick('camera')} style={styles.shutterWrap}>
              <LinearGradient colors={category.tile} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.shutter}>
                <View style={styles.shutterRing}><Camera size={34} color={category.ink} /></View>
                <Text style={[type.heading, { color: category.ink }]}>Take a photo</Text>
                <Text style={[type.small, { color: category.ink }]}>Capture it while you are there</Text>
              </LinearGradient>
            </Squish>
            <FieldButton label="Choose from gallery" secondary icon={<Images size={18} color={palette.ink} />} onPress={() => void pick('library')} />
          </View>}

      <View style={[styles.top, hasPhoto && styles.topOverPhoto]}>
        <View style={[styles.tag, { backgroundColor: hasPhoto ? 'rgba(255,255,255,0.92)' : category.tint }]}><Text style={[type.label, { color: category.ink }]} numberOfLines={1}>{target.kind === 'curator' ? 'Curator Quest' : category.label}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" disabled={busy} onPress={onClose} hitSlop={12} style={styles.close}><X size={20} color={palette.ink} /></Pressable>
      </View>

      <View style={[styles.sheet, !hasPhoto && styles.sheetFlat]}>
        {hasPhoto && <View style={styles.grabber} />}
        <TwoTone lead={hasPhoto ? 'Nice find.' : 'Then,'} strong={hasPhoto ? 'Anything to add?' : 'pin it and save it.'} size={24} />

        <Pressable accessibilityRole="button" accessibilityLabel={pin ? 'Location pinned. Tap to refresh.' : 'Pin my location'} onPress={() => { tap(); void locate(); }} style={styles.locationRow}>
          <View style={[styles.locationIcon, { backgroundColor: pin ? '#E3F9EE' : palette.violetSoft }]}>{pin ? <Check size={18} color={palette.leaf} strokeWidth={2.6} /> : <MapPin size={18} color={palette.violet600} />}</View>
          <Text style={[type.body, { flex: 1, color: palette.ink, fontFamily: fonts.semibold }]}>{locating ? 'Finding where you are…' : pin ? `Location pinned${pin.accuracy ? `, within ${Math.round(pin.accuracy)} m` : ''}` : 'Tap to pin your location'}</Text>
          {!locating && <Text style={[type.label, { color: palette.violet600, fontSize: 14 }]}>{pin ? 'Refresh' : 'Pin'}</Text>}
        </Pressable>

        <View style={{ gap: 6 }}>
          <Text style={[type.label, { color: palette.inkMuted, fontSize: 13 }]}>A line for future you</Text>
          <TextInput accessibilityLabel="Caption" placeholder="What made you stop here?" placeholderTextColor="#8E8AA3" value={caption} onChangeText={setCaption} editable={!busy} multiline maxLength={280} style={styles.input} />
        </View>

        <View style={styles.segment} accessibilityRole="radiogroup">
          {([false, true] as const).map(ghost => {
            const active = isGhost === ghost;
            return <Pressable key={String(ghost)} accessibilityRole="radio" accessibilityState={{ checked: active }} onPress={() => { tap(); setIsGhost(ghost); }} style={[styles.segmentItem, active && styles.segmentActive]}>
              {ghost ? <Ghost size={16} color={active ? palette.violet600 : palette.inkMuted} /> : <Lock size={16} color={active ? palette.ink : palette.inkMuted} />}
              <Text style={[type.label, { fontSize: 14, color: active ? palette.ink : palette.inkMuted }]}>{ghost ? 'Ghost Note' : 'Just for me'}</Text>
            </Pressable>;
          })}
        </View>
        <Text style={[type.small, { textAlign: 'center', marginTop: -4 }]}>{isGhost ? 'Your caption appears on the map for other explorers. Your photo stays private.' : 'Only you will see this find.'}</Text>
        {error ? <Text accessibilityRole="alert" style={[type.body, { color: '#B4232F' }]}>{error}</Text> : null}
        <ArrowButton label="Stamp it" busy={busy} disabled={!photo || !pin} onPress={() => void submit()} />
      </View>
    </ScrollView>
  </Modal>;
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  photoStage: { height: 400, backgroundColor: palette.ink },
  intro: { paddingHorizontal: 20, paddingTop: 84, gap: 16, overflow: 'hidden' },
  top: { position: 'absolute', top: 20, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topOverPhoto: { top: 24 },
  tag: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.pill, maxWidth: '75%' },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  shutterWrap: { borderRadius: radii.lg, ...glow(palette.ink, 0.06) },
  shutter: { borderRadius: radii.lg, paddingVertical: 34, alignItems: 'center', gap: 8 },
  shutterRing: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.white, marginBottom: 6, ...glow(palette.ink, 0.1) },
  retake: { position: 'absolute', right: 16, bottom: 48, flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.94)', paddingHorizontal: 14, paddingVertical: 9, borderRadius: radii.pill },
  sheet: { flexGrow: 1, marginTop: -28, backgroundColor: palette.paper, borderTopLeftRadius: radii.sheet, borderTopRightRadius: radii.sheet, padding: 20, paddingTop: 12, paddingBottom: 40, gap: 14 },
  sheetFlat: { marginTop: 8, paddingTop: 16 },
  grabber: { width: 40, height: 5, borderRadius: 3, backgroundColor: '#DAD6E8', alignSelf: 'center', marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: palette.white, borderRadius: radii.md, padding: 10, paddingRight: 16, ...glow(palette.ink, 0.04) },
  locationIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  input: { ...type.body, color: palette.ink, backgroundColor: palette.white, borderRadius: radii.md, padding: 16, minHeight: 84, textAlignVertical: 'top', ...glow(palette.ink, 0.04) },
  segment: { flexDirection: 'row', backgroundColor: '#EFECF8', borderRadius: radii.pill, padding: 4, gap: 4 },
  segmentItem: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', minHeight: 46, borderRadius: radii.pill },
  segmentActive: { backgroundColor: palette.white, ...glow(palette.ink, 0.08) },
});

async function findPin(): Promise<Pin> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) throw new Error('Allow location access so we can pin where you found it.');
  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  return { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy ?? null };
}
