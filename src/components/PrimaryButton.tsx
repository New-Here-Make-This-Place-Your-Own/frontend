import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Squish } from './FieldUI';
import { glow, palette, radii, type } from '@/theme/pop';
import { entry } from '@/theme/entry';

type Props = { label: string; onPress: () => void; disabled?: boolean; loading?: boolean; icon?: ReactNode; variant?: 'default' | 'entry' | 'entryGradient' };

/** Full-width call to action used by the entry flow and system screens. */
export function PrimaryButton({ label, onPress, disabled, loading, icon, variant = 'default' }: Props) {
  const fill = variant === 'entryGradient' ? entry.gradient : [palette.coral600, palette.coral600] as const;
  return <Squish label={label} onPress={onPress} disabled={disabled || loading} style={[styles.shadow, (disabled || loading) && { opacity: 0.5 }]}>
    <LinearGradient colors={fill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.button}>
      {loading ? <ActivityIndicator color={palette.white} /> : <View style={styles.row}><Text style={styles.label}>{label}</Text>{icon}</View>}
    </LinearGradient>
  </Squish>;
}

const styles = StyleSheet.create({
  shadow: { borderRadius: radii.pill, ...glow(palette.coral600, 0.28) },
  button: { minHeight: 56, borderRadius: radii.pill, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { ...type.button, fontSize: 16 },
});
