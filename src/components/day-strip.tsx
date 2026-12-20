import { memo, useRef, useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { dayKey, formatLongDay, formatMonth, mayotteParts, weekdayShort } from '@/domain/format';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { Check } from './icons';
import { Tap } from './tap';

/** Deux mois avant et deux mois après aujourd'hui. */
const AROUND = 60;
const STEP = 54;
const SIDE = 12;
const DAY = 86_400_000;

export type DayMark = 'done' | 'planned';

interface DayProps {
  date: Date;
  today: boolean;
  past: boolean;
  selected: boolean;
  mark?: DayMark;
  onPress: () => void;
}

const Day = memo(function Day({ date, today, past, selected, mark, onPress }: DayProps) {
  const { colors } = useTheme();
  const color = selected ? 'onPrimary' : past && mark !== 'done' ? 'secondary' : 'text';
  return (
    <Tap
      accessibilityLabel={`${formatLongDay(date)}${today ? ", aujourd'hui" : ''}${
        mark ? (mark === 'done' ? ', travail fait' : ', travail prévu') : ''
      }`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.day,
        {
          backgroundColor: selected ? colors.primary : mark ? colors.fill : 'transparent',
          borderColor: today && !selected ? colors.primary : 'transparent',
        },
      ]}
    >
      <AppText variant="tiny" color={color} maxFontSizeMultiplier={1.2}>
        {today ? 'Auj.' : weekdayShort(date)}
      </AppText>
      <AppText color={color} maxFontSizeMultiplier={1.2} style={styles.number}>
        {mayotteParts(date).day}
      </AppText>
      <View style={styles.mark}>
        {mark === 'done' && (
          <Icon icon={Check} size={14} color={selected ? 'onPrimary' : 'successText'} />
        )}
        {mark === 'planned' && (
          <View
            style={[styles.dot, { backgroundColor: selected ? colors.onPrimary : colors.primary }]}
          />
        )}
      </View>
    </Tap>
  );
});

interface DayStripProps {
  now: Date;
  selected: string;
  onSelect: (day: string) => void;
  markOf: (day: string) => DayMark | undefined;
}

/** Agenda : une bande de jours qui défile, avec le mois affiché au-dessus. */
export function DayStrip({ now, selected, onSelect, markOf }: DayStripProps) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const list = useRef<FlatList<Date>>(null);
  const placed = useRef(false);
  const [center, setCenter] = useState(AROUND);
  const today = dayKey(now);
  const days = Array.from(
    { length: AROUND * 2 + 1 },
    (_, i) => new Date(now.getTime() + (i - AROUND) * DAY),
  );
  const centerOn = (index: number, animated: boolean) =>
    list.current?.scrollToOffset({
      offset: Math.max(0, SIDE + index * STEP + 25 - width / 2),
      animated: animated && !still,
    });
  const far = Math.abs(center - AROUND) > 3 || selected !== today;
  return (
    <View>
      <View style={styles.head}>
        <AppText variant="h2" accessibilityLiveRegion="polite">
          {formatMonth(days[center])}
        </AppText>
        {far && (
          <Tap
            onPress={() => {
              onSelect(today);
              centerOn(AROUND, true);
            }}
            style={styles.back}
          >
            <AppText variant="label" color="primary">
              Aujourd'hui
            </AppText>
          </Tap>
        )}
      </View>
      <FlatList
        ref={list}
        horizontal
        data={days}
        extraData={[selected, markOf]}
        keyExtractor={dayKey}
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, index) => ({ length: STEP, offset: SIDE + STEP * index, index })}
        initialScrollIndex={AROUND - 3}
        initialNumToRender={10}
        scrollEventThrottle={64}
        contentContainerStyle={styles.strip}
        onLayout={() => {
          if (!placed.current) requestAnimationFrame(() => centerOn(AROUND, false));
          placed.current = true;
        }}
        onScroll={({ nativeEvent }) => {
          const at = Math.round((nativeEvent.contentOffset.x + width / 2 - SIDE - 25) / STEP);
          const next = Math.max(0, Math.min(days.length - 1, at));
          if (next !== center) setCenter(next);
        }}
        renderItem={({ item, index }) => {
          const key = dayKey(item);
          return (
            <View style={styles.cell}>
              <Day
                date={item}
                today={key === today}
                past={key < today}
                selected={key === selected}
                mark={markOf(key)}
                onPress={() => {
                  onSelect(key);
                  centerOn(index, true);
                }}
              />
            </View>
          );
        }}
      />
      <View style={styles.legend}>
        <Icon icon={Check} size={14} color="successText" />
        <AppText variant="small" color="secondary" style={styles.first}>
          Travail fait
        </AppText>
        <LegendDot />
        <AppText variant="small" color="secondary">
          Travail prévu
        </AppText>
      </View>
    </View>
  );
}

function LegendDot() {
  const { colors } = useTheme();
  return <View style={[styles.dot, { backgroundColor: colors.primary }]} />;
}

const styles = StyleSheet.create({
  head: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  back: { justifyContent: 'center' },
  strip: { paddingHorizontal: SIDE, paddingVertical: 2 },
  cell: { width: STEP },
  day: {
    width: 50,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderWidth: 1.5,
    borderRadius: radius.control,
  },
  number: { fontSize: 19, lineHeight: 24, fontWeight: '600' },
  mark: { height: 14, justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  first: { marginRight: 14 },
});
