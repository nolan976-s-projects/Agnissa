import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { searchCommunes } from '@/domain/communes';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { TextField } from './field';
import { Icon } from './icon';
import { Check, Search } from './icons';
import { Tap } from './tap';

interface CommuneFieldProps {
  value: string;
  onChange: (commune: string) => void;
}

/** Choix d'une commune : on tape les premières lettres et la liste se réduit. */
export function CommuneField({ value, onChange }: CommuneFieldProps) {
  const { colors } = useTheme();
  const [query, setQuery] = useState<string | null>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const open = query !== null;
  const results = searchCommunes(query === value ? '' : (query ?? ''));
  return (
    <View style={styles.gap}>
      <TextField
        label="Commune"
        icon={Search}
        placeholder="Tapez les premières lettres"
        autoCorrect={false}
        value={query ?? value}
        onChangeText={setQuery}
        onFocus={() => {
          clearTimeout(closing.current);
          setQuery(value);
        }}
        // Le délai laisse le temps de toucher une ligne avant que la liste se ferme.
        onBlur={() => {
          closing.current = setTimeout(() => setQuery(null), 200);
        }}
        selectTextOnFocus
      />
      {open && (
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          accessibilityLabel="Communes"
          style={[styles.list, { borderColor: colors.line }]}
        >
          {results.map((name) => (
            <Tap
              key={name}
              accessibilityRole="radio"
              accessibilityState={{ checked: name === value }}
              style={styles.option}
              onPress={() => {
                clearTimeout(closing.current);
                setQuery(null);
                onChange(name);
              }}
            >
              <AppText>{name}</AppText>
              {name === value && <Icon icon={Check} size={18} color="primary" />}
            </Tap>
          ))}
          {results.length === 0 && (
            <AppText color="secondary" style={styles.none}>
              Aucune commune à ce nom.
            </AppText>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 8 },
  list: { maxHeight: 208, borderWidth: 1, borderRadius: radius.control },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  none: { padding: 14 },
});
