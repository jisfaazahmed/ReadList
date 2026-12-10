import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useGetBookDetailsQuery } from '../../api/booksApi';
import { AppButton } from '../../components/AppButton';
import { AppIcon } from '../../components/AppIcon';
import { StateView } from '../../components/StateView';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
} from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useTheme } from '../../theme/useTheme';
import {
  selectIsFavourite,
  toggleFavourite,
} from '../favourites/favouritesSlice';
import { BookSummary, getCoverUrl } from './bookUtils';

type Props =
  | NativeStackScreenProps<HomeStackParamList, 'BookDetails'>
  | NativeStackScreenProps<FavouritesStackParamList, 'BookDetails'>;

export function BookDetailsScreen({ route }: Props) {
  const { workId } = route.params;
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const [imageError, setImageError] = useState(false);

  const isFavourite = useAppSelector(selectIsFavourite(workId));
  const {
    data: book,
    isLoading,
    isError,
    refetch,
  } = useGetBookDetailsQuery(workId);

  if (isLoading) {
    return (
      <View
        style={[
          styles.flex,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <StateView
          mode="loading"
          title="Loading book details..."
          message="Fetching synopsis and metadata from Open Library."
        />
      </View>
    );
  }

  if (isError || !book) {
    return (
      <View
        style={[
          styles.flex,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <StateView
          mode="error"
          title="Unable to load book details"
          message="We could not retrieve this work from Open Library."
          actionLabel="Retry"
          onAction={refetch}
        />
      </View>
    );
  }

  const coverUrl = !imageError ? getCoverUrl(book.coverId, 'L') : null;

  const handleToggleFavourite = () => {
    const parsedYear = book.firstPublishDate
      ? parseInt(book.firstPublishDate.slice(0, 4), 10)
      : undefined;

    const summary: BookSummary = {
      workId: book.workId,
      title: book.title,
      authors: book.authors,
      firstPublishYear:
        parsedYear && !Number.isNaN(parsedYear) ? parsedYear : undefined,
      coverId: book.coverId,
      subjects: book.subjects.slice(0, 4),
    };
    dispatch(toggleFavourite(summary));
  };

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[
        styles.content,
        { padding: theme.spacing.xl, paddingBottom: theme.spacing.xxl },
      ]}
    >
      <View style={styles.heroSection}>
        <View
          style={[
            styles.coverFrame,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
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
              size={48}
              color={theme.colors.textMuted}
            />
          )}
        </View>

        <Text
          style={[
            theme.typography.heading,
            styles.title,
            { color: theme.colors.textPrimary, marginTop: theme.spacing.lg },
          ]}
        >
          {book.title}
        </Text>

        <Text
          style={[
            theme.typography.subtitle,
            styles.authors,
            { color: theme.colors.textSecondary, marginTop: theme.spacing.xs },
          ]}
        >
          {book.authors.join(', ')}
        </Text>

        {book.firstPublishDate ? (
          <View
            style={[
              styles.metaPill,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderRadius: theme.radii.full,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs,
                marginTop: theme.spacing.sm,
              },
            ]}
          >
            <AppIcon
              name="calendar"
              size={14}
              color={theme.colors.textSecondary}
              style={styles.calendarIcon}
            />
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary },
              ]}
            >
              First published: {book.firstPublishDate}
            </Text>
          </View>
        ) : null}

        <View style={styles.ctaWrapper}>
          <AppButton
            label={isFavourite ? 'Saved in Favourites' : 'Add to Favourites'}
            onPress={handleToggleFavourite}
            variant={isFavourite ? 'danger' : 'primary'}
            icon="heart"
            fullWidth
          />
        </View>
      </View>

      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.lg,
            padding: theme.spacing.lg,
            marginTop: theme.spacing.xl,
          },
        ]}
      >
        <Text
          style={[
            theme.typography.title,
            { color: theme.colors.textPrimary, marginBottom: theme.spacing.sm },
          ]}
        >
          About this book
        </Text>
        <Text
          style={[
            theme.typography.body,
            { color: theme.colors.textSecondary },
          ]}
        >
          {book.description}
        </Text>
      </View>

      {book.subjects.length > 0 ? (
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
              padding: theme.spacing.lg,
              marginTop: theme.spacing.lg,
            },
          ]}
        >
          <Text
            style={[
              theme.typography.title,
              {
                color: theme.colors.textPrimary,
                marginBottom: theme.spacing.md,
              },
            ]}
          >
            Subjects & Genres
          </Text>
          <View style={[styles.tagsWrap, { gap: theme.spacing.sm }]}>
            {book.subjects.map(subject => (
              <View
                key={subject}
                style={[
                  styles.tagChip,
                  {
                    backgroundColor: theme.colors.accentSoft,
                    borderRadius: theme.radii.full,
                    paddingHorizontal: theme.spacing.md,
                  },
                ]}
              >
                <Text
                  style={[
                    theme.typography.caption,
                    styles.tagText,
                    { color: theme.colors.primary },
                  ]}
                >
                  {subject}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  heroSection: {
    alignItems: 'center',
  },
  coverFrame: {
    width: 170,
    height: 250,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    textAlign: 'center',
  },
  authors: {
    textAlign: 'center',
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarIcon: {
    marginRight: 6,
  },
  ctaWrapper: {
    width: '100%',
    marginTop: 20,
  },
  sectionCard: {
    borderWidth: 1,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagChip: {
    paddingVertical: 6,
  },
  tagText: {
    fontWeight: '600',
  },
});
