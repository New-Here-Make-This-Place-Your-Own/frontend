import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Camera, Check, Ghost, Images, Lock, MapPin, X } from 'lucide-react-native';
import { uploadQuestPhoto } from '@/lib/photos';
import { completeQuest, CompletionTarget } from '@/lib/backend';
import { FieldButton, Squish } from './FieldUI';
import { CompletionPostcard } from './CompletionPostcard';
import { categoryOf, palette, radii, type } from '@/theme/pop';
import { tap, thud } from '@/lib/haptics';

type Pin = { latitude: number; longitude: number; accuracy: number | null };

/** Camera-first capture sheet: photo, automatic location pin, caption, privacy. */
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

  return <Modal visible animationType="slide" presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : undefined} onRequestClose={() => { if (!busy) onClose(); }}>
    <ScrollView style={{ backgroundColor: palette.paper }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.top}>
        <View style={[styles.tag, { backgroundColor: category.tint }]}><Text style={[type.label, { color: category.ink }]}>{target.kind === 'curator' ? 'Weekly riddle' : category.label}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" disabled={busy} onPress={onClose} hitSlop={12} style={styles.close}><X size={20} color={palette.ink} /></Pressable>
      </View>
      <Text style={type.title}>Save what you found</Text>
      <Text style={type.body}>{target.prompt}</Text>

      {photo
        ? <View style={styles.photoFrame}><Image source={{ uri: photo.uri }} style={styles.photo} contentFit="cover" accessibilityLabel="Your photo" />
            <Pressable accessibilityRole="button" onPress={() => void pick('camera')} style={styles.retake}><Camera size={16} color={palette.ink} /><Text style={type.label}>Retake</Text></Pressable></View>
        : <Squish label="Take a photo" onPress={() => void pick('camera')} style={[styles.shutter, { backgroundColor: category.tint }]}>
            <View style={[styles.shutterRing, { borderColor: category.hue }]}><Camera size={34} color={category.ink} /></View>
            <Text style={[type.heading, { color: category.ink }]}>Take a photo</Text>
            <Text style={[type.small, { color: category.ink }]}>Capture it while you are there</Text>
          </Squish>}
      {!photo && <FieldButton label="Choose from gallery" secondary icon={<Images size={18} color={palette.ink} />} onPress={() => void pick('library')} />}

      <Pressable accessibilityRole="button" accessibilityLabel={pin ? 'Location pinned. Tap to refresh.' : 'Pin my location'} onPress={() => { tap(); void locate(); }} style={styles.locationRow}>
        <View style={[styles.locationIcon, { backgroundColor: pin ? '#DCF1E3' : '#FFF1CC' }]}>{pin ? <Check size={16} color={palette.leaf} /> : <MapPin size={16} color="#7A5300" />}</View>
        <Text style={[type.body, { flex: 1 }]}>{locating ? 'Finding where you are…' : pin ? `Location pinned${pin.accuracy ? ` (within ${Math.round(pin.accuracy)} m)` : ''}` : 'Tap to pin your location'}</Text>
      </Pressable>

      <TextInput accessibilityLabel="Caption" placeholder="What made you stop here? (optional)" placeholderTextColor={palette.inkMuted} value={caption} onChangeText={setCaption} editable={!busy} multiline maxLength={280} style={styles.input} />

      <View style={styles.segment} accessibilityRole="radiogroup">
        {([false, true] as const).map(ghost => {
          const active = isGhost === ghost;
          return <Pressable key={String(ghost)} accessibilityRole="radio" accessibilityState={{ checked: active }} onPress={() => { tap(); setIsGhost(ghost); }} style={[styles.segmentItem, active && styles.segmentActive]}>
            {ghost ? <Ghost size={16} color={active ? palette.white : palette.inkSoft} /> : <Lock size={16} color={active ? palette.white : palette.inkSoft} />}
            <Text style={[type.label, { color: active ? palette.white : palette.inkSoft }]}>{ghost ? 'Leave a Ghost Note' : 'Keep private'}</Text>
          </Pressable>;
        })}
      </View>
      <Text style={type.small}>{isGhost ? 'Your caption appears anonymously on the map near this spot. Your photo stays private.' : 'Only you will see this memory.'}</Text>
      {error ? <Text accessibilityRole="alert" style={[type.body, { color: palette.coral700 }]}>{error}</Text> : null}
      <FieldButton wide label="Save memory" busy={busy} disabled={!photo || !pin} onPress={() => void submit()} />
    </ScrollView>
  </Modal>;
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 24, paddingBottom: 48, gap: 16, width: '100%', maxWidth: 520, alignSelf: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radii.pill },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: palette.white, alignItems: 'center', justifyContent: 'center' },
  shutter: { borderRadius: radii.lg, paddingVertical: 32, alignItems: 'center', gap: 8 },
  shutterRing: { width: 84, height: 84, borderRadius: 42, borderWidth: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.white, marginBottom: 6 },
  photoFrame: { backgroundColor: palette.white, padding: 10, paddingBottom: 14, borderRadius: radii.md, transform: [{ rotate: '-1.5deg' }] },
  photo: { width: '100%', aspectRatio: 4 / 5, borderRadius: 10 },
  retake: { position: 'absolute', right: 20, bottom: 24, flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.94)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: palette.white, borderRadius: radii.md, padding: 14 },
  locationIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  input: { ...type.body, color: palette.ink, backgroundColor: palette.white, borderRadius: radii.md, padding: 16, minHeight: 96, textAlignVertical: 'top' },
  segment: { flexDirection: 'row', backgroundColor: palette.white, borderRadius: radii.pill, padding: 4, gap: 4 },
  segmentItem: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: radii.pill },
  segmentActive: { backgroundColor: palette.ink },
});

async function findPin(): Promise<Pin> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) throw new Error('Allow location access so we can pin where you found it.');
  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  return { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy ?? null };
}
