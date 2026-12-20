import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ImageRef } from '@/domain/types';

import { Photo } from './avatar';
import { IconButton } from './icon-button';
import { X } from './icons';

/** Photo en plein écran. */
export function PhotoViewer({ photo, onClose }: { photo: ImageRef | null; onClose: () => void }) {
  const { top } = useSafeAreaInsets();
  return (
    <Modal
      transparent
      statusBarTranslucent
      visible={photo !== null}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.back}>
        <Photo photo={photo} label="Photo agrandie" contentFit="contain" style={styles.photo} />
        <IconButton
          icon={X}
          color="onAccent"
          label="Fermer la photo"
          onPress={onClose}
          style={[styles.close, { top: top + 8 }]}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(6,18,38,0.94)' },
  photo: { flex: 1, backgroundColor: 'transparent' },
  close: {
    position: 'absolute',
    right: 12,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
});
