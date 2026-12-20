import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/** Ombre qui monte du bas d'une photo, pour lire le texte blanc posé dessus. */
export function Shade() {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <LinearGradient id="shade" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0.3" stopColor="#061226" stopOpacity={0.86} />
          <Stop offset="1" stopColor="#061226" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#shade)" />
    </Svg>
  );
}
