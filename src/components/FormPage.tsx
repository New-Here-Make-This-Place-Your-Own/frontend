import { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette } from '@/theme/pop';

export function FormPage({ children, variant = 'default', contentStyle, flush = false }: PropsWithChildren<{ variant?: 'default' | 'entry'; contentStyle?: StyleProp<ViewStyle>; flush?: boolean }>) {
  return <SafeAreaView style={styles.screen}>
    {variant === 'entry' && <LinearGradient pointerEvents="none" colors={['#EFEBFF', '#F6F4FF', palette.paper]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />}
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, flush && styles.flush, contentStyle]}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: palette.paper },
  content: { flexGrow: 1, width: '100%', maxWidth: 440, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 48, gap: 24 },
  flush: { padding: 0, paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0, gap: 0 },
});
