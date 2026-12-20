import { View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { TabHeader } from '@/components/screen';

export default function PrestataireHome() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Accueil" />
      <AccountGate>{null}</AccountGate>
    </View>
  );
}
