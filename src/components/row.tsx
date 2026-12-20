import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { ImageRef } from '@/domain/types';
import { GUTTER, radius, type ColorName } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar, Photo } from './avatar';
import { Icon, type IconProps } from './icon';
import { ChevronRight } from './icons';
import { Tap } from './tap';

interface RowProps {
  title: string;
  subtitle?: string;
  /** Ligne mise en avant, par exemple « Il reste 46 h ». */
  note?: string;
  noteColor?: ColorName;
  photo?: ImageRef;
  person?: { name: string; avatar: ImageRef | null };
  icon?: IconProps['icon'];
  /** Montant ou valeur, à droite. */
  value?: string;
  right?: ReactNode;
  onPress?: () => void;
  first?: boolean;
  titleColor?: ColorName;
}

/** Ligne de liste de la maquette : image, deux ou trois textes, chevron. */
export function Row({
  title,
  subtitle,
  note,
  noteColor = 'primary',
  photo,
  person,
  icon,
  value,
  right,
  onPress,
  first,
  titleColor,
}: RowProps) {
  const { colors } = useTheme();
  // Ligne de menu : une icône et un titre simple.
  const menu = icon !== undefined && !subtitle;
  const content = (
    <>
      {person ? (
        <Avatar person={person} size={52} />
      ) : photo !== undefined ? (
        <Photo photo={photo} style={styles.photo} />
      ) : (
        icon && <Icon icon={icon} size={22} color={titleColor ?? 'primary'} />
      )}
      <View style={styles.texts}>
        <AppText variant={menu ? 'body' : 'strong'} color={titleColor}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="secondary" color="secondary">
            {subtitle}
          </AppText>
        ) : null}
        {note ? (
          <AppText variant="label" color={noteColor}>
            {note}
          </AppText>
        ) : null}
      </View>
      {value && (
        <AppText variant={menu ? 'secondary' : 'strong'} color={menu ? 'secondary' : 'text'}>
          {value}
        </AppText>
      )}
      {right !== undefined
        ? right
        : onPress && <Icon icon={ChevronRight} size={20} color="secondary" />}
    </>
  );
  const style = [
    styles.row,
    !subtitle && !note && !photo && !person && styles.short,
    !first && { borderTopWidth: 1, borderTopColor: colors.line },
  ];
  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Tap
      onPress={onPress}
      accessibilityLabel={[title, subtitle, note, value].filter(Boolean).join(', ')}
      style={style}
    >
      {content}
    </Tap>
  );
}

interface SectionProps {
  title: string;
  action?: { label: string; onPress: () => void };
  children: ReactNode;
  /** Le contenu va jusqu'aux bords de l'écran. */
  bleed?: boolean;
}

/** Titre de section, avec un lien facultatif, puis son contenu. */
export function Section({ title, action, children, bleed }: SectionProps) {
  return (
    <View>
      <View style={styles.head}>
        <AppText variant="h2" style={styles.flex}>
          {title}
        </AppText>
        {action && (
          <Tap
            onPress={action.onPress}
            accessibilityLabel={`${action.label} : ${title}`}
            style={styles.action}
          >
            <AppText variant="label" color="primary">
              {action.label}
            </AppText>
          </Tap>
        )}
      </View>
      <View style={!bleed && styles.gutter}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  short: { minHeight: 56 },
  photo: { width: 56, height: 56, borderRadius: radius.control },
  texts: { flex: 1, minWidth: 0, gap: 1 },
  flex: { flex: 1 },
  head: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: GUTTER,
  },
  action: { justifyContent: 'center' },
  gutter: { paddingHorizontal: GUTTER },
});
