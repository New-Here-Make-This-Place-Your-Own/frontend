import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, X } from 'lucide-react-native';
import { FieldButton } from './FieldUI';
import { mapThemes } from '@/theme/map-themes';
import { palette, radii, type } from '@/theme/pop';

/**
 * Explains what Premium unlocks. Purchases are not connected yet: the
 * button records interest only, until a store integration sets
 * `app_metadata.plan` on the account.
 */
export function PremiumSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [asked, setAsked] = useState(false);
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <Pressable accessibilityLabel="Close" style={styles.scrim} onPress={onClose} />
    <View style={styles.sheet}>
      <ScrollView contentContainerStyle={{ gap: 16 }}>
        <View style={styles.top}>
          <LinearGradient colors={[palette.sunshine, palette.coral]} style={styles.crown}><Crown size={22} color={palette.ink} /></LinearGradient>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} hitSlop={12}><X size={22} color={palette.ink} /></Pressable>
        </View>
        <Text style={type.title}>New Here Premium</Text>
        <Text style={type.body}>Switch your map to any theme, as often as you like.</Text>
        <View style={styles.grid}>{mapThemes.filter(t => t.premium).map(theme => <View key={theme.id} style={styles.theme}>
          <LinearGradient colors={theme.swatch} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.swatch} />
          <Text style={[type.label, { color: palette.ink }]}>{theme.name}</Text>
          <Text style={type.small}>{theme.description}</Text>
        </View>)}</View>
        {asked
          ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: palette.leaf }]}>Premium is almost ready. We’ll let you know as soon as you can upgrade.</Text>
          : <FieldButton wide label="Get Premium" onPress={() => setAsked(true)} />}
      </ScrollView>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(28,28,24,0.4)' },
  sheet: { backgroundColor: palette.paper, borderTopLeftRadius: radii.sheet, borderTopRightRadius: radii.sheet, padding: 24, paddingBottom: 40, maxHeight: '85%' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  crown: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  grid: { gap: 12 },
  theme: { backgroundColor: palette.white, borderRadius: radii.md, padding: 14, gap: 6 },
  swatch: { height: 56, borderRadius: radii.sm },
});
