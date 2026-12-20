import { View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { TabHeader } from '@/components/screen';

export default function Find() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Trouver" />
      <AccountGate>{null}</AccountGate>
    </View>
  );
}
