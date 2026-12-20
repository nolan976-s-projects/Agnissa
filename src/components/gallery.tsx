import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { ImageRef } from '@/domain/types';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Photo } from './avatar';
import { PhotoHero } from './photo-hero';

/** Photos d'une annonce, une par écran. La première grandit depuis la carte touchée. */
export function Gallery({ photos, height }: { photos: ImageRef[]; height: number }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  if (photos.length === 0) return <Photo photo={null} style={{ height }} />;
  return (
    <PhotoHero photo={photos[0]} height={height} label="Photo de l'annonce" after>
      {photos.length > 1 && (
        <>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={32}
            onScroll={({ nativeEvent }) => {
              const next = Math.round(nativeEvent.contentOffset.x / width);
              if (next !== index) setIndex(next);
            }}
          >
            {photos.map((photo, i) => (
              <Photo
                key={photo}
                photo={photo}
                label={`Photo ${i + 1} de l'annonce`}
                style={{ width, height }}
              />
            ))}
          </ScrollView>
          <View style={[styles.count, { backgroundColor: colors.accentStrong }]}>
            <AppText variant="small" color="onAccent" accessibilityLiveRegion="polite">
              {index + 1} sur {photos.length}
            </AppText>
          </View>
        </>
      )}
    </PhotoHero>
  );
}

const styles = StyleSheet.create({
  count: {
    position: 'absolute',
    right: 20,
    bottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 14,
  },
});
