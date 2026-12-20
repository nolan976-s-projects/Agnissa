import { ScrollView } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { Conversations } from '@/components/conversations';
import { Screen } from '@/components/screen';

export default function PrestataireMessages() {
  return (
    <Screen title="Messages" scroll={false}>
      <AccountGate>
        <ScrollView contentContainerStyle={{ paddingTop: 8, paddingBottom: 40 }}>
          <Conversations mode="prestataire" />
        </ScrollView>
      </AccountGate>
    </Screen>
  );
}
