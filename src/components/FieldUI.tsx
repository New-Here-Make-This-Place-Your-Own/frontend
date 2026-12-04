import { PropsWithChildren, ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { entry } from '@/theme/entry';

export function FieldPage({ title, icon, action, children }: PropsWithChildren<{ title: string; icon?: ImageSource; action?: ReactNode }>) {
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: '#fdfbf7' }}><ScrollView contentContainerStyle={field.page}>
    <StatusBar style="dark" />
    <View style={field.header}><View style={field.row}>{icon && <Image source={icon} style={{ width: 22, height: 22 }} contentFit="contain" tintColor={entry.colors.rust} />}<Text style={field.brand}>{title}</Text></View>{action}</View>
    {children}
  </ScrollView></SafeAreaView>;
}
export function FieldButton({ label, onPress, secondary = false, disabled = false, busy = false }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; busy?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress} style={({ pressed }) => [field.button, secondary && field.secondary, (pressed || disabled || busy) && { opacity: .55 }]}>
    {busy ? <ActivityIndicator color={secondary ? entry.colors.rust : '#fff'} /> : <Text style={[field.buttonText, secondary && { color: entry.colors.rust }]}>{label}</Text>}
  </Pressable>;
}
export function FieldNotice({ error, loading, empty, retry }: { error?: string; loading?: boolean; empty?: string; retry?: () => void }) {
  if (error) return <View style={field.notice}><Text accessibilityRole="alert" style={field.error}>{error}</Text>{retry && <FieldButton label="Try again" onPress={retry} secondary />}</View>;
  if (loading) return <ActivityIndicator accessibilityLabel="Loading" color={entry.colors.rust} style={{ padding: 24 }} />;
  if (empty) return <View style={field.notice}><Text style={field.body}>{empty}</Text></View>;
  return null;
}
export const field = StyleSheet.create({
  page: { width: '100%', alignSelf: 'center', flexGrow: 1, maxWidth: 560, paddingHorizontal: 20, backgroundColor: '#fdfbf7', paddingTop: 8, paddingBottom: 32, gap: 24 },
  header: { minHeight: 56, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f3e8dc', gap: 12, paddingBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  brand: { fontFamily: entry.fonts.serif, fontSize: 26, color: entry.colors.ink },
  title: { fontFamily: entry.fonts.serif, fontSize: 34, lineHeight: 40, color: entry.colors.ink },
  heading: { fontFamily: entry.fonts.serif, fontSize: 26, lineHeight: 32, color: entry.colors.ink },
  body: { fontFamily: entry.fonts.sans, fontSize: 14, lineHeight: 23, color: '#6b625b' },
  caption: { fontFamily: entry.fonts.sans, fontSize: 11, lineHeight: 18, color: '#6b625b' },
  eyebrow: { fontFamily: entry.fonts.bold, fontSize: 10, lineHeight: 17, letterSpacing: 1.1, textTransform: 'uppercase', color: entry.colors.rust },
  italic: { fontFamily: entry.fonts.italic, fontSize: 21, lineHeight: 29, color: '#6b625b' },
  card: { backgroundColor: '#fffefb', borderRadius: 20, padding: 20, gap: 14, borderWidth: 1, borderColor: '#f3e6dc' },
  button: { backgroundColor: entry.colors.coral, paddingHorizontal: 20, paddingVertical: 13, minHeight: 46, borderRadius: 999, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', maxWidth: '100%' },
  secondary: { backgroundColor: '#fff5ee', borderWidth: 1, borderColor: '#efd8ca' },
  buttonText: { fontFamily: entry.fonts.semibold, fontSize: 12, lineHeight: 18, color: '#fff', textAlign: 'center' },
  badge: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: '#faede1', alignSelf: 'flex-start', maxWidth: '100%' },
  notice: { padding: 20, backgroundColor: '#f5f1eb', borderRadius: 16, gap: 12 },
  error: { fontFamily: entry.fonts.sans, fontSize: 13, lineHeight: 21, color: entry.colors.rust },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 42, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 999, borderWidth: 1, borderColor: '#eadfd5', backgroundColor: '#fffdf9' },
  chipActive: { backgroundColor: '#faede1', borderColor: '#fa6b50' },
});
