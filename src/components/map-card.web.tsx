import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Badge } from './badge';
import { Pin, type MapCardProps } from './map-pin';

const roads = [
  'M70 190C92 140 96 96 140 70s110-20 210-58',
  'M96 130c50 10 98 8 150 30',
  'M188 60c6 40 20 66 12 92',
];
const houses = [
  [112, 98, 18, 14],
  [138, 92, 14, 18],
  [158, 104, 20, 14],
  [212, 72, 16, 16],
  [236, 82, 22, 14],
  [216, 108, 20, 18],
  [152, 152, 20, 14],
  [118, 156, 16, 16],
  [270, 50, 18, 14],
  [240, 20, 18, 12],
  [176, 24, 20, 14],
];
const SPAN = 0.012;

/** react-native-maps n'existe pas sur le web : on affiche la carte dessinée de la maquette. */
export function MapCard({ point, label, height = 190, placed = true, onChange }: MapCardProps) {
  const { colors } = useTheme();
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [pin, setPin] = useState({ x: 0.58, y: 0.5 });
  return (
    <Pressable
      disabled={!onChange}
      accessibilityLabel={`Carte : ${label}`}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      onPress={(event) => {
        // Sur le web, le clic donne `offsetX` et non `locationX`.
        const { offsetX, offsetY } = event.nativeEvent as unknown as MouseEvent;
        const next = { x: offsetX / size.width, y: offsetY / size.height };
        setPin(next);
        onChange?.({
          latitude: point.latitude - (next.y - pin.y) * SPAN,
          longitude: point.longitude + (next.x - pin.x) * SPAN,
        });
      }}
      style={[styles.card, { height }]}
    >
      <View style={[StyleSheet.absoluteFill, styles.drawing]}>
        <Svg width="100%" height="100%" viewBox="0 0 350 190" preserveAspectRatio="xMidYMid slice">
          <Rect width={350} height={190} fill={colors.fill} />
          <Path d="M0 0h96c-6 26-30 34-40 62-9 27-32 34-56 40z" fill={colors.soft} />
          <Path d="M250 190c4-30 30-52 62-56 16-2 28-10 38-18v74z" fill={colors.line} />
          {[
            { color: colors.border, width: 9 },
            { color: colors.surface, width: 6 },
          ].map(({ color, width }) => (
            <G key={width} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round">
              {roads.map((d) => (
                <Path key={d} d={d} />
              ))}
            </G>
          ))}
          {houses.map(([x, y, width, houseHeight]) => (
            <Rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={width}
              height={houseHeight}
              rx={2}
              fill={colors.border}
            />
          ))}
        </Svg>
        {placed && (
          <View style={[styles.pin, { left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }]}>
            <Pin />
          </View>
        )}
      </View>
      <Badge label={label} style={styles.label} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderRadius: radius.control },
  drawing: { pointerEvents: 'none' },
  pin: { position: 'absolute', marginLeft: -17, marginTop: -42 },
  label: { position: 'absolute', left: 10, bottom: 10 },
});
