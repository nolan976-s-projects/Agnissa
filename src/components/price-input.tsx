import * as Haptics from 'expo-haptics';
import { StyleSheet, TextInput, View } from 'react-native';

import type { Pricing } from '@/domain/types';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { Minus, Plus } from './icons';

const MAX = 999;

interface PriceInputProps {
  label: string;
  /** Prix en euros entiers, 0 si rien n'est écrit. */
  value: number;
  onChange: (euros: number) => void;
  kind: Pricing['kind'];
}

/** Grand prix au centre, avec moins et plus. Pas de 1 € à l'heure, de 5 € au forfait. */
export function PriceInput({ label, value, onChange, kind }: PriceInputProps) {
  const { colors, dark } = useTheme();
  const step = kind === 'hourly' ? 1 : 5;
  const move = (by: number) => {
    Haptics.selectionAsync();
    onChange(Math.max(0, Math.min(MAX, value + by)));
  };
  const text = value ? String(value) : '';
  const side = [styles.side, { backgroundColor: colors.fill }];
  return (
    <View style={styles.row}>
      <IconButton
        icon={Minus}
        color="primary"
        label="Baisser le prix"
        onPress={() => move(-step)}
        style={side}
      />
      <View style={styles.center}>
        <TextInput
          accessibilityLabel={label}
          keyboardType="number-pad"
          keyboardAppearance={dark ? 'dark' : 'light'}
          placeholder="0"
          placeholderTextColor={colors.secondary}
          selectionColor={colors.primary}
          maxLength={3}
          maxFontSizeMultiplier={1.2}
          value={text}
          onChangeText={(next) => onChange(Number(next.replace(/\D/g, '')))}
          style={[styles.input, { color: colors.text, width: Math.max(1, text.length) * 31 + 8 }]}
        />
        <AppText style={styles.unit} maxFontSizeMultiplier={1.2}>
          {kind === 'hourly' ? '€/h' : '€'}
        </AppText>
      </View>
      <IconButton
        icon={Plus}
        color="primary"
        label="Augmenter le prix"
        onPress={() => move(step)}
        style={side}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  side: { width: 56, height: 56, borderRadius: radius.control },
  center: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  input: { height: 64, padding: 0, fontSize: 48, fontWeight: '700', textAlign: 'right' },
  unit: { fontSize: 24, lineHeight: 32, fontWeight: '600', paddingTop: 10 },
});
