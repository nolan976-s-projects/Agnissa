import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatSeconds } from '@/domain/format';
import type { Message } from '@/domain/types';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { Pause, Play } from './icons';

const BARS = 26;

/** Lecture d'un vocal. Les vocaux de démo n'ont pas de fichier : leur lecture est simulée. */
function useVoice({ uri, seconds }: NonNullable<Message['voice']>) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);
  const [elapsed, setElapsed] = useState<number | null>(null);
  useEffect(() => {
    if (elapsed === null) return;
    const timer = setTimeout(
      () => setElapsed(elapsed + 0.1 >= seconds ? null : elapsed + 0.1),
      100,
    );
    return () => clearTimeout(timer);
  }, [elapsed, seconds]);

  if (!uri) {
    return {
      playing: elapsed !== null,
      part: elapsed === null ? 1 : elapsed / seconds,
      toggle: () => setElapsed(elapsed === null ? 0 : null),
    };
  }
  const ended = status.didJustFinish || status.currentTime >= status.duration;
  return {
    playing: status.playing,
    part: status.playing ? status.currentTime / Math.max(status.duration, 0.1) : 1,
    toggle: () => {
      if (status.playing) return player.pause();
      if (ended) player.seekTo(0);
      player.play();
    },
  };
}

function VoiceBubble({ voice, mine }: { voice: NonNullable<Message['voice']>; mine: boolean }) {
  const { colors } = useTheme();
  const { playing, part, toggle } = useVoice(voice);
  const { seconds } = voice;
  return (
    <View style={[styles.voice, { backgroundColor: mine ? colors.accent : colors.fill }]}>
      <IconButton
        icon={playing ? Pause : Play}
        filled
        size={18}
        color={mine ? 'accentStrong' : 'onPrimary'}
        label={`${playing ? 'Mettre en pause' : 'Écouter'} le message vocal, ${seconds} secondes`}
        onPress={toggle}
        style={[styles.play, { backgroundColor: mine ? colors.onAccent : colors.primary }]}
      />
      <View style={styles.bars}>
        {Array.from({ length: BARS }, (_, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              {
                height: Math.round(
                  6 + 22 * Math.abs(Math.sin(i * 1.9 + seconds) * Math.cos(i * 0.7 + seconds / 3)),
                ),
                backgroundColor: mine ? colors.onAccent : colors.text,
                opacity: i / BARS <= part ? 1 : 0.4,
              },
            ]}
          />
        ))}
      </View>
      <AppText variant="small" color={mine ? 'onAccent' : 'text'}>
        {formatSeconds(seconds)}
      </AppText>
    </View>
  );
}

/** Bulle de texte, bulle vocale ou message système. */
export function MessageBubble({ message, mine }: { message: Message; mine: boolean }) {
  const { colors } = useTheme();
  if (message.kind === 'system') {
    return (
      <AppText variant="small" color="secondary" center style={styles.system}>
        {message.text}
      </AppText>
    );
  }
  return (
    <View style={[styles.line, mine ? styles.mine : styles.theirs]}>
      {message.voice ? (
        <VoiceBubble voice={message.voice} mine={mine} />
      ) : (
        <View style={[styles.text, { backgroundColor: mine ? colors.accent : colors.fill }]}>
          <AppText color={mine ? 'onAccent' : 'text'} selectable>
            {message.text}
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  system: { alignSelf: 'center', maxWidth: 290, marginVertical: 8 },
  line: { maxWidth: '82%' },
  mine: { alignSelf: 'flex-end' },
  theirs: { alignSelf: 'flex-start' },
  text: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  voice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 14,
    borderRadius: 26,
  },
  play: { borderRadius: 22 },
  bars: { height: 30, flexDirection: 'row', alignItems: 'center', gap: 2 },
  bar: { width: 3, borderRadius: 2 },
});
