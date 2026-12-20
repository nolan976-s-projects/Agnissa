import { View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { TabHeader } from '@/components/screen';

export default function PrestataireProfile() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Profil" />
      <AccountGate>{null}</AccountGate>
    </View>
  );
}
