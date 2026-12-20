import { ScrollView, StyleSheet, View } from 'react-native';

import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Tap } from './tap';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function Chip({ label, selected, onPress }: ChipProps) {
  const { colors } = useTheme();
  return (
    <Tap
      onPress={onPress}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.soft : colors.fill,
          borderColor: selected ? colors.primary : 'transparent',
        },
      ]}
    >
      <AppText
        color={selected ? 'primary' : 'text'}
        style={styles.label}
        maxFontSizeMultiplier={1.5}
      >
        {label}
      </AppText>
    </Tap>
  );
}

interface ChipsProps<T extends string> {
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  /** Une seule ligne qui défile, au lieu de passer à la ligne. */
  scroll?: boolean;
}

export function Chips<T extends string>({ options, selected, onToggle, scroll }: ChipsProps<T>) {
  const chips = options.map(({ value, label }) => (
    <Chip
      key={value}
      label={label}
      selected={selected.includes(value)}
      onPress={() => onToggle(value)}
    />
  ));
  if (!scroll) return <View style={styles.wrap}>{chips}</View>;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {chips}
    </ScrollView>
  );
}

/** Transforme une liste de textes en options. */
export const asOptions = <T extends string>(values: readonly T[]) =>
  values.map((value) => ({ value, label: value }));

const styles = StyleSheet.create({
  chip: {
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.control,
    borderWidth: 1.5,
  },
  label: { fontWeight: '500' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scroll: { flexGrow: 0 },
  row: { gap: 8, paddingHorizontal: GUTTER },
});
