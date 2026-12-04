import { ReactNode } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { field } from './FieldUI';

export function Card({ children, tint, style }: { children: ReactNode; tint?: string; style?: StyleProp<ViewStyle> }) {
  return <View style={[field.card, tint ? { backgroundColor: tint } : null, style]}>{children}</View>;
}
