import { Platform, StyleSheet, Switch, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { Check } from './icons';
import { Tap } from './tap';

interface ToggleProps {
  label: string;
  helper?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

// Sur le web, la pastille active a sa propre couleur, absente des types de React Native.
const webThumb = Platform.OS === 'web' ? { activeThumbColor: '#FFFFFF' } : null;

/** Interrupteur seul, aux couleurs d'Agnissa. */
export function OnOff({ label, value, onChange }: Omit<ToggleProps, 'helper'>) {
  const { colors } = useTheme();
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ true: colors.accent, false: colors.disabled }}
      thumbColor="#FFFFFF"
      ios_backgroundColor={colors.disabled}
      {...webThumb}
    />
  );
}

/** Ligne avec interrupteur. */
export function Toggle({ label, helper, value, onChange }: ToggleProps) {
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <AppText>{label}</AppText>
        {helper && (
          <AppText variant="secondary" color="secondary">
            {helper}
          </AppText>
        )}
      </View>
      <OnOff label={label} value={value} onChange={onChange} />
    </View>
  );
}

/** Case à cocher avec son texte. */
export function Checkbox({ label, value, onChange }: ToggleProps) {
  const { colors } = useTheme();
  return (
    <Tap
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.row}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: value ? colors.primary : 'transparent',
            borderColor: value ? colors.primary : colors.secondary,
          },
        ]}
      >
        {value && <Icon icon={Check} size={18} color="onPrimary" />}
      </View>
      <AppText style={styles.flex}>{label}</AppText>
    </Tap>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
