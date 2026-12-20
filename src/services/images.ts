import type { ImageSource } from 'expo-image';

import type { ImageRef } from '@/domain/types';
import { mockImages } from '@/mocks/images';

/** Une clé de démo donne l'image du projet, sinon c'est l'adresse d'un fichier. */
export const imageSource = (ref: ImageRef): ImageSource | number =>
  (mockImages[ref] as number | undefined) ?? { uri: ref };
