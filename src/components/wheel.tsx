import * as Haptics from 'expo-haptics';
import { useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from './app-text';
import { Tap } from './tap';

const ROW = 44;

interface WheelProps {
  label: string;
  values: number[];
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}

/** Roulette : la valeur au centre est choisie. Se règle aussi avec le lecteur d'écran. */
export function Wheel({ label, values, value, onChange, format = String }: WheelProps) {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const placed = useRef(false);
  const index = values.indexOf(value);
  const goTo = (next: number, animated = true) =>
    ref.current?.scrollTo({ y: Math.max(0, Math.min(values.length - 1, next)) * ROW, animated });
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: format(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        goTo(index + (nativeEvent.actionName === 'increment' ? 1 : -1))
      }
      style={styles.wheel}
    >
      <ScrollView
        ref={ref}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={ROW}
        decelerationRate="fast"
        scrollEventThrottle={32}
        contentContainerStyle={styles.content}
        onLayout={() => {
          if (!placed.current) goTo(index, false);
          placed.current = true;
        }}
        onScroll={({ nativeEvent }) => {
          const at = Math.round(nativeEvent.contentOffset.y / ROW);
          const next = values[Math.max(0, Math.min(values.length - 1, at))];
          if (next === value) return;
          Haptics.selectionAsync();
          onChange(next);
        }}
      >
        {values.map((v, i) => (
          <Tap key={v} onPress={() => goTo(i)} style={styles.row}>
            <AppText
              maxFontSizeMultiplier={1.2}
              color={v === value ? 'text' : 'secondary'}
              style={v === value ? styles.selected : styles.other}
            >
              {format(v)}
            </AppText>
          </Tap>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wheel: { flex: 1, height: ROW * 3 },
  content: { paddingVertical: ROW },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
  selected: { fontSize: 24, lineHeight: 30, fontWeight: '600' },
  other: { fontSize: 20, lineHeight: 26, fontWeight: '500' },
});
