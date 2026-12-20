import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dayKey, formatLongDay, formatMonth, mayotteDate, mayotteParts } from '@/domain/format';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { ChevronLeft, ChevronRight } from './icons';
import { Tap } from './tap';

const MONTHS_AHEAD = 6;
const weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

interface CalendarProps {
  /** Jour choisi, « 2026-12-20 ». */
  value: string | null;
  onChange: (day: string) => void;
}

/** Calendrier d'un mois, d'aujourd'hui aux six mois suivants. */
export function Calendar({ value, onChange }: CalendarProps) {
  const { colors } = useTheme();
  const today = mayotteParts(new Date());
  const todayKey = dayKey(new Date());
  const [offset, setOffset] = useState(() => {
    if (!value) return 0;
    const [year, month] = value.split('-').map(Number);
    return (year - today.year) * 12 + month - 1 - today.month;
  });
  const first = mayotteDate(today.year, today.month + offset, 1);
  const { year, month, weekday } = mayotteParts(first);
  const blanks = (weekday + 6) % 7;
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return (
    <View style={[styles.box, { backgroundColor: colors.fill }]}>
      <View style={styles.head}>
        <View style={offset === 0 && styles.off}>
          <IconButton
            icon={ChevronLeft}
            label="Mois précédent"
            onPress={() => setOffset(Math.max(0, offset - 1))}
          />
        </View>
        <AppText variant="strong" accessibilityLiveRegion="polite">
          {formatMonth(first)}
        </AppText>
        <View style={offset === MONTHS_AHEAD && styles.off}>
          <IconButton
            icon={ChevronRight}
            label="Mois suivant"
            onPress={() => setOffset(Math.min(MONTHS_AHEAD, offset + 1))}
          />
        </View>
      </View>
      <View style={styles.grid} aria-hidden>
        {weekdays.map((day) => (
          <View key={day} style={styles.cell}>
            <AppText
              variant="tiny"
              color="secondary"
              maxFontSizeMultiplier={1.2}
              style={styles.bold}
            >
              {day}
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.grid}>
        {Array.from({ length: blanks }, (_, i) => (
          <View key={`blank-${i}`} style={styles.cell} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = mayotteDate(year, month, i + 1);
          const key = dayKey(date);
          const past = key < todayKey;
          const selected = key === value;
          return (
            <Tap
              key={key}
              disabled={past}
              accessibilityLabel={formatLongDay(date)}
              accessibilityState={{ selected, disabled: past }}
              onPress={() => onChange(key)}
              style={styles.cell}
            >
              <View
                style={[
                  styles.day,
                  selected && { backgroundColor: colors.primary },
                  key === todayKey && !selected && { borderColor: colors.primary },
                ]}
              >
                <AppText
                  maxFontSizeMultiplier={1.2}
                  color={selected ? 'onPrimary' : past ? 'disabled' : 'text'}
                  style={[styles.number, (selected || key === todayKey) && styles.today]}
                >
                  {i + 1}
                </AppText>
              </View>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 4, padding: 12, borderRadius: radius.card },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  off: { opacity: 0.4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.28%', alignItems: 'center', justifyContent: 'center' },
  bold: { fontWeight: '600' },
  day: {
    width: 42,
    height: 42,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { fontSize: 17, fontWeight: '500' },
  today: { fontWeight: '700' },
});
