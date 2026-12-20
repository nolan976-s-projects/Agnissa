import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { formatSeconds } from '@/domain/format';
import { useVoiceRecorder } from '@/hooks/use-voice-recorder';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { ArrowUp, Mic } from './icons';
import { Tap } from './tap';

/** Glissement vers la gauche qui annule l'enregistrement. */
const CANCEL_AT = -90;

function RecordingDot() {
  const { colors } = useTheme();
  const still = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (!still) opacity.set(withRepeat(withTiming(0.3, { duration: 600 }), -1, true));
  }, [opacity, still]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return <Animated.View style={[styles.dot, { backgroundColor: colors.dangerText }, pulse]} />;
}

interface MessageInputProps {
  onText: (text: string) => void;
  onVoice: (voice: { uri: string; seconds: number }) => void;
  quickReplies: string[];
}

/** Saisie d'un message : texte, réponses rapides, ou vocal en maintenant le micro. */
export function MessageInput({ onText, onVoice, quickReplies }: MessageInputProps) {
  const { colors, dark } = useTheme();
  const [text, setText] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const voice = useVoiceRecorder(onVoice);
  const ready = text.trim() !== '';

  const hold = Gesture.Pan()
    .minDistance(0)
    .shouldCancelWhenOutside(false)
    .runOnJS(true)
    .onBegin(() => {
      setCancelling(false);
      voice.start();
    })
    .onUpdate(({ translationX }) => {
      const next = translationX < CANCEL_AT;
      if (next === cancelling) return;
      setCancelling(next);
      Haptics.selectionAsync();
    })
    .onFinalize((_, success) => {
      voice.finish(success && !cancelling);
      setCancelling(false);
    });

  const send = () => {
    onText(text);
    setText('');
  };
  return (
    <View style={styles.input}>
      {quickReplies.length > 0 && !voice.recording && (
        <View style={styles.quick} accessibilityLabel="Réponses rapides">
          {quickReplies.map((reply) => (
            <Tap
              key={reply}
              onPress={() => onText(reply)}
              style={[styles.reply, { backgroundColor: colors.soft }]}
            >
              <AppText variant="label" color="primary">
                {reply}
              </AppText>
            </Tap>
          ))}
        </View>
      )}
      {voice.hint && !voice.recording && (
        <AppText variant="small" color="secondary" accessibilityLiveRegion="polite">
          Maintenez le micro pour enregistrer.
        </AppText>
      )}
      <View style={styles.bar}>
        {voice.recording ? (
          <View style={styles.recording} accessibilityLiveRegion="polite">
            <RecordingDot />
            <AppText variant="strong">{formatSeconds(voice.seconds)}</AppText>
            <AppText
              variant="secondary"
              color={cancelling ? 'dangerText' : 'secondary'}
              numberOfLines={1}
              style={styles.flex}
            >
              {cancelling ? 'Relâchez pour annuler' : 'Glissez à gauche pour annuler'}
            </AppText>
          </View>
        ) : (
          <TextInput
            accessibilityLabel="Votre message"
            placeholder="Votre message"
            placeholderTextColor={colors.secondary}
            selectionColor={colors.primary}
            keyboardAppearance={dark ? 'dark' : 'light'}
            maxFontSizeMultiplier={1.6}
            maxLength={500}
            multiline
            value={text}
            onChangeText={setText}
            style={[styles.field, { color: colors.text, backgroundColor: colors.fill }]}
          />
        )}
        {ready && !voice.recording ? (
          <Tap
            accessibilityLabel="Envoyer"
            onPress={send}
            style={[styles.round, { backgroundColor: colors.primary }]}
          >
            <Icon icon={ArrowUp} color="onPrimary" />
          </Tap>
        ) : (
          <GestureDetector gesture={hold}>
            <View
              accessible
              accessibilityRole="button"
              accessibilityLabel={
                voice.recording ? 'Envoyer le message vocal' : 'Enregistrer un message vocal'
              }
              // Avec un lecteur d'écran, on ne peut pas maintenir : un appui démarre, un autre envoie.
              accessibilityActions={[{ name: 'activate' }]}
              onAccessibilityAction={() => (voice.recording ? voice.finish(true) : voice.start())}
              style={[
                styles.round,
                { backgroundColor: voice.recording ? colors.primary : colors.soft },
              ]}
            >
              <Icon icon={Mic} size={22} color={voice.recording ? 'onPrimary' : 'primary'} />
            </View>
          </GestureDetector>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  input: { gap: 12 },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reply: { justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.control },
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  field: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    maxHeight: 132,
    paddingHorizontal: 14,
    paddingTop: 13,
    paddingBottom: 13,
    borderRadius: radius.control,
    fontSize: 17,
    outlineWidth: 0,
  },
  recording: { flex: 1, height: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  round: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
  },
});
