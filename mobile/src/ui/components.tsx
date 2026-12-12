import { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from './theme';

/** `top` is for screens without a navigation header, to clear the status bar. */
export function Screen({ children, top }: { children: ReactNode; top?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.content, top && { paddingTop: 20 + insets.top }]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Button({ label, onPress, outline }: { label: string; onPress: () => void; outline?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.button, outline && s.outline]}>
      <Text style={[s.buttonText, outline && { color: colors.accent }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[s.chip, on && s.chipOn]}>
      <Text style={{ color: on ? '#FFFFFF' : colors.ink, fontWeight: '500' }}>{label}</Text>
    </Pressable>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <View style={s.row}>{children}</View>;

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.muted} {...props}
        style={[s.input, props.multiline && { height: 100, paddingTop: 12, textAlignVertical: 'top' }]} />
    </View>
  );
}

export const Card = ({ children }: { children: ReactNode }) => <View style={s.card}>{children}</View>;

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  h1: { fontSize: 28, fontWeight: '700', color: colors.ink },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink },
  body: { fontSize: 14, lineHeight: 20, color: colors.ink },
  muted: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontSize: 13, fontWeight: '600', color: colors.ink },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  card: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  input: { backgroundColor: colors.card, borderColor: colors.fieldLine, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, height: 52, fontSize: 15, color: colors.ink },
  button: { minHeight: 50, borderRadius: 14, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  outline: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.accent },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: colors.fieldLine, backgroundColor: colors.card, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  badge: { fontSize: 12, backgroundColor: colors.accentSoft, color: colors.accentInk, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' },
});
