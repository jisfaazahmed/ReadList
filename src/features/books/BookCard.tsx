import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../../components/AppIcon';
import { IconButton } from '../../components/IconButton';
import { useTheme } from '../../theme/useTheme';
import { BookSummary, getCoverUrl } from './bookUtils';

interface BookCardProps {
  book: BookSummary;
  isFavourite: boolean;
  onPress: (workId: string) => void;
  onToggleFavourite: (book: BookSummary) => void;
}

export function BookCard({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
}: BookCardProps) {
  const { theme } = useTheme();
  const [imageError, setImageError] = useState(false);

  const coverUrl = !imageError ? getCoverUrl(book.coverId, 'M') : null;
  const authorText = book.authors.slice(0, 2).join(', ');
  const primarySubject = book.subjects[0];

  return (
    <Pressable
      onPress={() => onPress(book.workId)}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${book.title}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.coverContainer,
          {
            backgroundColor: theme.colors.surfaceMuted,
            borderRadius: theme.radii.sm,
          },
        ]}
      >
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={styles.coverImage}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <AppIcon
            name="book-open"
            size={24}
            color={theme.colors.textMuted}
          />
        )}
      </View>

      <View style={[styles.details, { marginLeft: theme.spacing.md }]}>
        <Text
          numberOfLines={2}
          style={[theme.typography.title, { color: theme.colors.textPrimary }]}
        >
          {book.title}
        </Text>

        <Text
          numberOfLines={1}
          style={[
            theme.typography.caption,
            {
              color: theme.colors.textSecondary,
              marginTop: theme.spacing.xs,
            },
          ]}
        >
          {authorText}
          {book.firstPublishYear ? ` · ${book.firstPublishYear}` : ''}
        </Text>

        <View style={[styles.metaRow, { marginTop: theme.spacing.sm }]}>
          {primarySubject ? (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.colors.accentSoft,
                  borderRadius: theme.radii.full,
                  paddingHorizontal: theme.spacing.sm,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  theme.typography.label,
                  { color: theme.colors.primary },
                ]}
              >
                {primarySubject}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <IconButton
        icon="heart"
        size={20}
        onPress={() => onToggleFavourite(book)}
        accessibilityLabel={
          isFavourite
            ? `Remove ${book.title} from favourites`
            : `Add ${book.title} to favourites`
        }
        color={isFavourite ? theme.colors.favorite : theme.colors.textMuted}
        backgroundColor={
          isFavourite ? theme.colors.dangerSoft : 'transparent'
        }
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  coverContainer: {
    width: 64,
    height: 92,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  details: {
    flex: 1,
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  badge: {
    maxWidth: 180,
    paddingVertical: 3,
  },
});
