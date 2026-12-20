import { AppText } from './app-text';
import { Button } from './button';
import { Sheet } from './sheet';

export function TermsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Conditions"
      footer={<Button variant="secondary" title="Fermer" onPress={onClose} />}
    >
      <AppText color="secondary">
        Le texte des CGV et des CGU sera ajouté ici avant la mise en ligne.
      </AppText>
    </Sheet>
  );
}
