import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar } from './avatar';
import { Icon, type IconProps } from './icon';
import { Mic, Phone, Volume } from './icons';
import { Tap } from './tap';

interface CallButtonProps {
  icon: IconProps['icon'];
  text: string;
  label: string;
  on?: boolean;
  hangUp?: boolean;
  onPress: () => void;
}

function CallButton({ icon, text, label, on, hangUp, onPress }: CallButtonProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.item}>
      <Tap
        accessibilityLabel={label}
        accessibilityState={hangUp ? undefined : { selected: on }}
        onPress={onPress}
        style={[
          styles.button,
          {
            backgroundColor: hangUp ? colors.danger : on ? '#FFFFFF' : 'rgba(255,255,255,0.16)',
          },
        ]}
      >
        <Icon icon={icon} size={28} color={on ? 'accentStrong' : 'onAccent'} />
      </Tap>
      <AppText variant="small" color="onAccent" aria-hidden maxFontSizeMultiplier={1.2}>
        {text}
      </AppText>
    </View>
  );
}

interface CallProps {
  person: { name: string; avatar: string | null };
  open: boolean;
  onClose: () => void;
}

// shortcut: appel simulé. Le vrai passera par un numéro masqué, chez un opérateur de téléphonie.
/** Appel en plein écran. Le numéro reste caché des deux côtés. */
export function Call({ person, open, onClose }: CallProps) {
  const { colors } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const hangUp = () => {
    setMuted(false);
    setSpeaker(false);
    onClose();
  };
  return (
    <Modal visible={open} animationType="fade" statusBarTranslucent onRequestClose={hangUp}>
      <View
        accessibilityViewIsModal
        style={[
          styles.screen,
          {
            backgroundColor: colors.accentStrong,
            paddingTop: top + 96,
            paddingBottom: Math.max(bottom, 24) + 32,
          },
        ]}
      >
        <Avatar person={person} size={128} />
        <View style={styles.texts}>
          <AppText variant="h1" color="onAccent" center>
            {person.name}
          </AppText>
          <AppText variant="body" color="onAccentSoft" center>
            Appel en cours
          </AppText>
          <AppText variant="secondary" color="onAccentSoft" center>
            Votre numéro reste caché.
          </AppText>
        </View>
        <View style={styles.buttons}>
          <CallButton
            icon={Mic}
            text="Micro"
            label="Couper le micro"
            on={muted}
            onPress={() => setMuted(!muted)}
          />
          <CallButton icon={Phone} text="Raccrocher" label="Raccrocher" hangUp onPress={hangUp} />
          <CallButton
            icon={Volume}
            text="Haut-parleur"
            label="Haut-parleur"
            on={speaker}
            onPress={() => setSpeaker(!speaker)}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', paddingHorizontal: 20 },
  texts: { flex: 1, gap: 6, paddingTop: 24 },
  buttons: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  item: { width: 96, alignItems: 'center', gap: 8 },
  button: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
