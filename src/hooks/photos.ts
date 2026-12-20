import * as ImagePicker from 'expo-image-picker';

import { toast } from '@/components/toast';
import type { ImageRef } from '@/domain/types';

// shortcut: les fichiers restent dans le cache du téléphone. À envoyer vers Supabase Storage ensuite.

/** Choisit des photos dans la galerie. Liste vide si la personne annule. */
export async function pickPhotos(limit = 1): Promise<ImageRef[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    quality: 0.7,
  });
  return result.canceled ? [] : result.assets.slice(0, limit).map((asset) => asset.uri);
}

/** Prend une photo, ou ouvre la galerie si l'appareil photo n'est pas disponible. */
export async function takePhoto(): Promise<ImageRef | undefined> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    toast("Autorisez l'appareil photo dans les réglages du téléphone.");
    return undefined;
  }
  try {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    return result.canceled ? undefined : result.assets[0].uri;
  } catch {
    // Pas d'appareil photo, par exemple sur un simulateur.
    return (await pickPhotos())[0];
  }
}
