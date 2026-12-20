import { ScrollView, View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { Conversations } from '@/components/conversations';
import { TAB_BAR_SPACE, TabHeader } from '@/components/screen';

export default function JobberMessages() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title="Messages" />
      <AccountGate>
        <ScrollView contentContainerStyle={{ paddingTop: 4, paddingBottom: TAB_BAR_SPACE }}>
          <Conversations mode="jobber" />
        </ScrollView>
      </AccountGate>
    </View>
  );
}
