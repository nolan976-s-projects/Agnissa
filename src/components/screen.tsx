import { router } from 'expo-router';
import type { ComponentRef, ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GUTTER } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { ChevronLeft, X } from './icons';

/** Hauteur laissée libre sous le contenu par la barre d'onglets flottante. */
export const TAB_BAR_SPACE = 112;

/** Revient en arrière, ou à l'accueil si la page a été ouverte directement. */
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

interface HeaderProps {
  title?: string;
  /** Croix pour un parcours à abandonner, flèche pour une page. */
  close?: boolean;
  hideBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
}

export function Header({ title, close, hideBack, onBack = goBack, right }: HeaderProps) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top + 4 }]}>
      <View style={styles.side}>
        {!hideBack && (
          <IconButton
            icon={close ? X : ChevronLeft}
            size={26}
            label={close ? 'Fermer' : 'Retour'}
            onPress={onBack}
          />
        )}
      </View>
      <AppText
        variant="strong"
        accessibilityRole="header"
        center
        numberOfLines={2}
        maxFontSizeMultiplier={1.4}
        style={styles.title}
      >
        {title}
      </AppText>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

interface ScreenProps extends HeaderProps {
  children: ReactNode;
  /** Remplace l'en-tête standard. `null` pour ne rien afficher. */
  header?: ReactNode;
  /** Bouton principal, toujours visible en bas. */
  footer?: ReactNode;
  /** `false` si l'écran gère lui-même son défilement. */
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
}

/** Gabarit d'une page : en-tête, contenu qui défile, pied de page et clavier. */
export function Screen({
  children,
  header,
  footer,
  scroll = true,
  refreshing = false,
  onRefresh,
  contentStyle,
  scrollRef,
  ...headerProps
}: ScreenProps) {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.flex, { backgroundColor: colors.background }]}
    >
      {header === undefined ? <Header {...headerProps} /> : header}
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={[
            styles.content,
            !footer && { paddingBottom: bottom + 24 },
            contentStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          refreshControl={
            onRefresh && (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            )
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.flex}>{children}</View>
      )}
      {footer && <Footer>{footer}</Footer>}
    </KeyboardAvoidingView>
  );
}

export function Footer({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.footer,
        {
          borderTopColor: colors.line,
          backgroundColor: colors.background,
          paddingBottom: Math.max(bottom, 12) + 4,
        },
      ]}
    >
      {children}
    </View>
  );
}

/** Titre d'un onglet, aligné à gauche, avec ses boutons à droite. */
export function TabHeader({ title, children }: { title: string; children?: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.tabHeader, { paddingTop: top + 8 }]}>
      <AppText variant="h1" style={styles.flex}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 4 },
  side: { minWidth: 44, minHeight: 44, flexDirection: 'row' },
  right: { justifyContent: 'flex-end' },
  title: { flex: 1 },
  content: { flexGrow: 1, gap: 20, paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 24 },
  footer: { gap: 10, paddingTop: 12, paddingHorizontal: GUTTER, borderTopWidth: 1 },
  tabHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingLeft: GUTTER,
    paddingRight: 12,
    paddingBottom: 6,
  },
});
