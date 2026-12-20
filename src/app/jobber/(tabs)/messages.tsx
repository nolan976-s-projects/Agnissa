import { View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { TabHeader } from '@/components/screen';

export default function Messages() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Messages" />
      <AccountGate>{null}</AccountGate>
    </View>
  );
}
