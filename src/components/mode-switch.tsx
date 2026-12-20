import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { Mode } from '@/domain/types';
import { homeOf, useSession } from '@/state/session';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Tap } from './tap';

/** Change de mode et ouvre l'accueil correspondant. */
export function switchMode(mode: Mode) {
  useSession.getState().setMode(mode);
  router.replace(homeOf(mode));
}

export function ModeSwitch({ mode }: { mode: Mode }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Mode de l'application"
      style={[styles.group, { backgroundColor: colors.soft }]}
    >
      {(['jobber', 'prestataire'] as const).map((value) => {
        const checked = value === mode;
        return (
          <Tap
            key={value}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => !checked && switchMode(value)}
            style={[styles.item, checked && { backgroundColor: colors.accent }]}
          >
            <AppText
              variant="label"
              color={checked ? 'onAccent' : 'primary'}
              maxFontSizeMultiplier={1.15}
            >
              {value === 'jobber' ? 'Jobber' : 'Prestataire'}
            </AppText>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', borderRadius: 22 },
  item: { justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22 },
});
