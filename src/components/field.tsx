import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Icon, type IconProps } from './icon';

interface FieldProps {
  label: string;
  helper?: string;
  error?: string;
  children: ReactNode;
}

export function Field({ label, helper, error, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      {children}
      {(error || helper) && (
        <AppText
          variant="small"
          color={error ? 'dangerText' : 'secondary'}
          accessibilityLiveRegion="polite"
        >
          {error || helper}
        </AppText>
      )}
    </View>
  );
}

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Cache le libellé à l'écran. Il reste lu par le lecteur d'écran. */
  hideLabel?: boolean;
  helper?: string;
  error?: string;
  icon?: IconProps['icon'];
  suffix?: string;
}

/** Champ de saisie, sur une ou plusieurs lignes (`multiline`). */
export function TextField({
  label,
  hideLabel,
  helper,
  error,
  icon,
  suffix,
  multiline,
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const { colors, dark } = useTheme();
  const [focused, setFocused] = useState(false);
  const box = (
    <View
      style={[
        styles.box,
        multiline && styles.area,
        {
          backgroundColor: colors.fill,
          borderColor: error ? colors.dangerText : focused ? colors.primary : 'transparent',
        },
      ]}
    >
      {icon && <Icon icon={icon} size={20} color="secondary" />}
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? helper}
        placeholderTextColor={colors.secondary}
        selectionColor={colors.primary}
        keyboardAppearance={dark ? 'dark' : 'light'}
        maxFontSizeMultiplier={1.6}
        multiline={multiline}
        {...input}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[styles.input, multiline && styles.multiline, { color: colors.text }]}
      />
      {suffix && (
        <AppText variant="body" color="secondary">
          {suffix}
        </AppText>
      )}
    </View>
  );
  if (hideLabel) return box;
  return (
    <Field label={label} helper={helper} error={error}>
      {box}
    </Field>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  box: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: radius.control,
    borderWidth: 2,
  },
  area: { alignItems: 'flex-start' },
  input: { flex: 1, minWidth: 0, minHeight: 48, padding: 0, fontSize: 17, outlineWidth: 0 },
  multiline: { minHeight: 112, paddingVertical: 11, textAlignVertical: 'top' },
});
