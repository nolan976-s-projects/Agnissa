import { Image, type ImageProps } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ImageStyle } from 'react-native';

import type { ImageRef } from '@/domain/types';
import { imageSource } from '@/services';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';

interface PhotoProps extends Omit<ImageProps, 'source' | 'style'> {
  photo: ImageRef | null | undefined;
  style?: StyleProp<ImageStyle>;
  /** Description. Sans elle, la photo est décorative. */
  label?: string;
}

/** Photo d'une annonce ou d'une personne, avec un fond en attendant l'image. */
export function Photo({ photo, style, label, ...props }: PhotoProps) {
  const { colors } = useTheme();
  return (
    <Image
      source={photo ? imageSource(photo) : null}
      contentFit="cover"
      transition={120}
      recyclingKey={photo ?? undefined}
      accessible={Boolean(label)}
      accessibilityLabel={label}
      {...props}
      style={[{ backgroundColor: colors.soft }, style]}
    />
  );
}

interface AvatarProps {
  person: { name: string; avatar: ImageRef | null };
  size?: number;
}

/** Portrait rond, ou initiale si la personne n'a pas de photo. */
export function Avatar({ person, size = 48 }: AvatarProps) {
  const { colors } = useTheme();
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (person.avatar) return <Photo photo={person.avatar} style={shape} />;
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.initial, shape, { backgroundColor: colors.soft }]}
    >
      <AppText
        color="primary"
        maxFontSizeMultiplier={1}
        style={{ fontSize: size * 0.42, lineHeight: size * 0.54, fontWeight: '600' }}
      >
        {person.name.charAt(0).toUpperCase()}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  initial: { alignItems: 'center', justifyContent: 'center' },
});
