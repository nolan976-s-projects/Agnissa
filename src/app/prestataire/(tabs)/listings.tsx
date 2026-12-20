import { View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { TabHeader } from '@/components/screen';

export default function MyListings() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Annonces" />
      <AccountGate>{null}</AccountGate>
    </View>
  );
}
