import {
  getRecordingPermissionsAsync,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';

import { toast } from '@/components/toast';

/** En dessous, on considère que la personne a juste touché le micro. */
const MIN_SECONDS = 1;

/**
 * Enregistre un vocal sur le téléphone. `start` quand le doigt se pose, `finish` quand il se lève.
 * `finish(false)` annule.
 */
export function useVoiceRecorder(onRecorded: (voice: { uri: string; seconds: number }) => void) {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, directory: 'document' });
  const [seconds, setSeconds] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  // Le doigt peut se lever avant que le micro soit prêt.
  const held = useRef(false);
  const startedAt = useRef<number | null>(null);

  const recording = seconds !== null;
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      if (startedAt.current) setSeconds((Date.now() - startedAt.current) / 1000);
    }, 200);
    return () => clearInterval(timer);
  }, [recording]);

  const stop = async () => {
    startedAt.current = null;
    setSeconds(null);
    await recorder.stop();
    // Sans cela, l'iPhone lirait les vocaux dans l'écouteur.
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
  };

  const start = async () => {
    if (held.current || startedAt.current) return;
    held.current = true;
    setHint(false);
    try {
      if (!(await getRecordingPermissionsAsync()).granted) {
        // La demande du téléphone interrompt le geste : on enregistrera au prochain appui.
        held.current = false;
        const { granted } = await requestRecordingPermissionsAsync();
        if (granted) setHint(true);
        else toast('Autorisez le micro dans les réglages du téléphone.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      if (!held.current) {
        setHint(true);
        await stop();
        return;
      }
      recorder.record();
      startedAt.current = Date.now();
      setSeconds(0);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      held.current = false;
      startedAt.current = null;
      setSeconds(null);
      toast('Le micro est indisponible.');
    }
  };

  const finish = async (keep: boolean) => {
    held.current = false;
    if (!startedAt.current) return;
    const length = Math.round((Date.now() - startedAt.current) / 1000);
    const long = length >= MIN_SECONDS;
    if (keep && !long) setHint(true);
    try {
      await stop();
    } catch {
      toast("Le message vocal n'a pas pu être enregistré.");
      return;
    }
    if (keep && long && recorder.uri) onRecorded({ uri: recorder.uri, seconds: length });
  };

  return { recording, seconds: seconds ?? 0, hint, start, finish };
}
