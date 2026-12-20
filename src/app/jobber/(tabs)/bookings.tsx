import { View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { TabHeader } from '@/components/screen';

export default function Bookings() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Prestations" />
      <AccountGate>{null}</AccountGate>
    </View>
  );
}
