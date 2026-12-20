import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { Check } from './icons';

interface TimelineProps {
  steps: { name: string; detail?: string }[];
  /** Nombre d'étapes déjà faites. La suivante est l'étape en cours. */
  done: number;
}

/** Étapes d'une prestation, l'une sous l'autre. */
export function Timeline({ steps, done }: TimelineProps) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="list">
      {steps.map(({ name, detail }, i) => {
        const past = i < done;
        const current = i === done;
        return (
          <View
            key={name}
            accessible
            accessibilityLabel={`${name}, ${past ? 'fait' : current ? 'en cours' : 'à venir'}${detail ? `. ${detail}` : ''}`}
            style={styles.step}
          >
            <View>
              {i < steps.length - 1 && (
                <View
                  style={[styles.line, { backgroundColor: past ? colors.primary : colors.line }]}
                />
              )}
              <View
                style={[
                  styles.dot,
                  {
                    borderColor: past || current ? colors.primary : colors.border,
                    backgroundColor: past ? colors.primary : colors.background,
                  },
                ]}
              >
                {past && <Icon icon={Check} size={15} color="onPrimary" />}
              </View>
            </View>
            <View style={styles.texts}>
              <AppText
                variant="body"
                color={i > done ? 'secondary' : 'text'}
                style={current ? styles.current : styles.other}
              >
                {name}
              </AppText>
              {detail ? (
                <AppText variant="secondary" color="secondary">
                  {detail}
                </AppText>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 14, minHeight: 52 },
  line: { position: 'absolute', left: 12, top: 26, bottom: 0, width: 2 },
  dot: {
    width: 26,
    height: 26,
    borderWidth: 2,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, paddingBottom: 12 },
  current: { fontWeight: '700' },
  other: { fontWeight: '500' },
});
