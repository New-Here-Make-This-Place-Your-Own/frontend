import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, X } from 'lucide-react-native';
import { ArrowButton, TwoTone } from './Glow';
import { ThemePreview } from './MapThemeSheet';
import { mapThemes } from '@/theme/map-themes';
import { palette, radii, type } from '@/theme/pop';

/**
 * Explains what Plus (the premium plan) unlocks. Purchases are not connected yet: the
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
          <LinearGradient colors={[palette.violet, palette.peach]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.crown}><Crown size={22} color={palette.white} /></LinearGradient>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} hitSlop={12}><X size={22} color={palette.ink} /></Pressable>
        </View>
        <TwoTone lead="New Here" strong="Plus" size={28} />
        <Text style={type.body}>A Curator Quest every week: a riddle that leads you to one of the city’s hidden places. Plus every map mood, switched as often as you like.</Text>
        <View style={styles.grid}>{mapThemes.filter(t => t.premium).map(theme => <View key={theme.id} style={styles.theme}>
          <View style={styles.swatch}><ThemePreview theme={theme} height={64} /></View>
          <Text style={[type.label, { color: palette.ink }]}>{theme.name}</Text>
          <Text style={type.small}>{theme.description}</Text>
        </View>)}</View>
        {asked
          ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: palette.leaf }]}>Plus is almost ready. We’ll let you know as soon as you can upgrade.</Text>
          : <ArrowButton label="Get Plus" tone="violet" onPress={() => setAsked(true)} />}
      </ScrollView>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(15,14,23,0.35)' },
  sheet: { backgroundColor: palette.paper, borderTopLeftRadius: radii.sheet, borderTopRightRadius: radii.sheet, padding: 24, paddingBottom: 40, maxHeight: '85%' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  crown: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  grid: { gap: 12 },
  theme: { backgroundColor: palette.white, borderRadius: radii.md, padding: 12, gap: 6, shadowColor: palette.ink, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 1 },
  swatch: { height: 64, borderRadius: radii.sm, overflow: 'hidden' },
});
