import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Tap } from './tap';

interface RadioRowProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  first?: boolean;
}

/** Ligne à cocher, une seule réponse possible. */
export function RadioRow({ label, selected, onPress, first }: RadioRowProps) {
  const { colors } = useTheme();
  return (
    <Tap
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.row, !first && { borderTopWidth: 1, borderTopColor: colors.line }]}
    >
      <AppText variant="body" style={styles.flex}>
        {label}
      </AppText>
      <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.secondary }]}>
        {selected && <View style={[styles.bullet, { backgroundColor: colors.primary }]} />}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bullet: { width: 10, height: 10, borderRadius: 5 },
});
