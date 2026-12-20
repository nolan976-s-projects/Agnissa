import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { View } from 'react-native';

import { Link, MessageCircle, Phone } from './icons';
import { Row } from './row';
import { Sheet } from './sheet';
import { toast } from './toast';

interface ShareSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Chemin de la page dans l'app, par exemple `/person/faiza`. */
  path: string;
  text: string;
}

export function ShareSheet({ open, onClose, title, path, text }: ShareSheetProps) {
  // shortcut: lien interne à l'app. À remplacer par un lien du site quand le domaine sera choisi.
  const url = Linking.createURL(path);
  const body = encodeURIComponent(`${text} ${url}`);
  const openApp = async (target: string, missing: string) => {
    onClose();
    try {
      await Linking.openURL(target);
    } catch {
      toast(missing);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <View>
        <Row
          first
          icon={Link}
          title="Copier le lien"
          right={<View />}
          onPress={async () => {
            await Clipboard.setStringAsync(url);
            onClose();
            toast('Lien copié');
          }}
        />
        <Row
          icon={MessageCircle}
          title="WhatsApp"
          right={<View />}
          onPress={() => openApp(`https://wa.me/?text=${body}`, "WhatsApp ne s'ouvre pas.")}
        />
        <Row
          icon={Phone}
          title="SMS"
          right={<View />}
          onPress={() => openApp(`sms:?&body=${body}`, "Les messages ne s'ouvrent pas.")}
        />
      </View>
    </Sheet>
  );
}
