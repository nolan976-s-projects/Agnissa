import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import type { ListQuery } from '@/hooks/use-list';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Button, type ButtonProps } from './button';

interface MessageProps {
  title: string;
  body: string;
  actions?: ButtonProps[];
}

/** Titre, explication et boutons : sert aux listes vides et aux erreurs. */
export function Message({ title, body, actions = [] }: MessageProps) {
  return (
    <View style={styles.message}>
      <AppText variant="h2" center>
        {title}
      </AppText>
      <AppText color="secondary" center style={styles.body}>
        {body}
      </AppText>
      <View style={styles.actions}>
        {actions.map((action) => (
          <Button key={action.title} {...action} />
        ))}
      </View>
    </View>
  );
}

export function ErrorMessage({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <View accessibilityRole="alert">
      <Message
        title={title}
        body="Vérifiez votre connexion, puis réessayez."
        actions={[{ title: 'Réessayer', onPress: onRetry }]}
      />
    </View>
  );
}

export function OfflineBanner({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.offline, { backgroundColor: colors.soft }]}>
      <AppText variant="secondary">
        <AppText variant="label">Hors connexion.</AppText> {text}
      </AppText>
    </View>
  );
}

/** Groupe de blocs gris qui respirent pendant le chargement. */
export function Skeleton({ children }: { children: ReactNode }) {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.set(withRepeat(withTiming(0.45, { duration: 700 }), -1, true));
  }, [opacity]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Chargement"
      style={animated}
    >
      {children}
    </Animated.View>
  );
}

export function Block({
  width = '100%',
  height,
  round = radius.small,
}: {
  width?: DimensionValue;
  height: number;
  round?: number;
}) {
  const { colors } = useTheme();
  return <View style={{ width, height, borderRadius: round, backgroundColor: colors.fill }} />;
}

export function RowsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <Skeleton>
      <View style={styles.gutter}>
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={styles.row}>
            <Block width={56} height={56} round={radius.control} />
            <View style={styles.lines}>
              <Block width="68%" height={16} />
              <Block width="44%" height={14} />
            </View>
          </View>
        ))}
      </View>
    </Skeleton>
  );
}

/** Chargement ou erreur d'une page de détail, en attendant ses données. */
export function PageStates({
  query,
  errorTitle,
}: {
  query: { isError: boolean; refetch: () => unknown };
  errorTitle: string;
}) {
  if (query.isError) return <ErrorMessage title={errorTitle} onRetry={query.refetch} />;
  return (
    <Skeleton>
      <View style={styles.page}>
        <Block height={88} round={radius.card} />
        <Block width="72%" height={20} />
        <Block width="48%" height={16} />
        <Block height={180} round={radius.card} />
      </View>
    </Skeleton>
  );
}

interface ListStatesProps<T> {
  query: ListQuery<T>;
  errorTitle: string;
  offlineText: string;
  empty: MessageProps;
  skeleton?: ReactNode;
  children: (items: T[]) => ReactNode;
}

/** Affiche le bon état d'une liste : chargement, erreur, vide, hors connexion ou plein. */
export function ListStates<T>({
  query,
  errorTitle,
  offlineText,
  empty,
  skeleton = <RowsSkeleton />,
  children,
}: ListStatesProps<T>) {
  if (query.state === 'loading') return skeleton;
  if (query.state === 'error') return <ErrorMessage title={errorTitle} onRetry={query.retry} />;
  return (
    <>
      {query.state === 'offline' && <OfflineBanner text={offlineText} />}
      {query.items.length === 0 ? <Message {...empty} /> : children(query.items)}
    </>
  );
}

const styles = StyleSheet.create({
  page: { gap: 16 },
  message: { gap: 8, paddingTop: 64, paddingBottom: 24, paddingHorizontal: GUTTER },
  body: { alignSelf: 'center', maxWidth: 310, marginBottom: 16 },
  actions: { gap: 10 },
  offline: {
    marginHorizontal: GUTTER,
    marginVertical: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.control,
  },
  gutter: { paddingHorizontal: GUTTER },
  row: { height: 76, flexDirection: 'row', alignItems: 'center', gap: 12 },
  lines: { flex: 1, gap: 8 },
});
