import { View } from 'react-native';

import { AppText } from '@/components/app-text';

export default function Index() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <AppText variant="h1" color="primary">
        Agnissa
      </AppText>
    </View>
  );
}
