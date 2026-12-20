import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Glass } from './glass';
import { Icon } from './icon';
import { IconButton } from './icon-button';
import { Search, X } from './icons';

interface SearchFieldProps extends Pick<TextInputProps, 'placeholder' | 'autoFocus'> {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  /** Effet verre, pour une recherche qui flotte au-dessus du contenu. */
  glass?: boolean;
}

export function SearchField({ label, value, onChangeText, glass, ...input }: SearchFieldProps) {
  const { colors, dark } = useTheme();
  const Box = glass ? Glass : View;
  return (
    <Box style={[styles.box, glass ? styles.glass : { backgroundColor: colors.fill }]}>
      <Icon icon={Search} size={20} color="secondary" />
      <TextInput
        {...input}
        accessibilityLabel={label}
        accessibilityRole="search"
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.secondary}
        selectionColor={colors.primary}
        keyboardAppearance={dark ? 'dark' : 'light'}
        returnKeyType="search"
        autoCorrect={false}
        maxFontSizeMultiplier={1.5}
        style={[styles.input, { color: colors.text }]}
      />
      {value !== '' && (
        <IconButton
          icon={X}
          size={18}
          color="secondary"
          label="Effacer la recherche"
          onPress={() => onChangeText('')}
          style={styles.clear}
        />
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.control,
  },
  glass: { borderRadius: 24, paddingHorizontal: 16 },
  input: { flex: 1, minWidth: 0, height: 44, padding: 0, fontSize: 16, outlineWidth: 0 },
  clear: { marginRight: -12 },
});
