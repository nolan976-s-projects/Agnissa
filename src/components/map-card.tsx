import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Badge } from './badge';
import { Pin, type MapCardProps } from './map-pin';

/** Carte avec un point. On touche la carte, ou on glisse le point, pour le déplacer. */
export function MapCard({ point, label, height = 190, placed = true, onChange }: MapCardProps) {
  const { colors, dark } = useTheme();
  return (
    <View
      accessible={!onChange}
      accessibilityLabel={`Carte : ${label}`}
      style={[styles.card, { height, backgroundColor: colors.fill }]}
    >
      <MapView
        style={StyleSheet.absoluteFill}
        // Quand la commune change, la carte se recentre.
        key={onChange ? label : `${point.latitude},${point.longitude}`}
        initialRegion={{ ...point, latitudeDelta: 0.012, longitudeDelta: 0.012 }}
        userInterfaceStyle={dark ? 'dark' : 'light'}
        scrollEnabled={Boolean(onChange)}
        zoomEnabled={Boolean(onChange)}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
        onPress={onChange && ((event) => onChange(event.nativeEvent.coordinate))}
      >
        {placed && (
          <Marker
            coordinate={point}
            anchor={{ x: 0.5, y: 1 }}
            draggable={Boolean(onChange)}
            onDragEnd={onChange && ((event) => onChange(event.nativeEvent.coordinate))}
          >
            <Pin />
          </Marker>
        )}
      </MapView>
      <Badge label={label} style={styles.label} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', borderRadius: radius.control },
  label: { position: 'absolute', left: 10, bottom: 10 },
});
