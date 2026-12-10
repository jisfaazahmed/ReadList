import React from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StateView } from '../../components/StateView';
import type {
  FavouritesStackParamList,
  MainTabParamList,
} from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useTheme } from '../../theme/useTheme';
import { BookCard } from '../books/BookCard';
import type { BookSummary } from '../books/bookUtils';
import { selectFavourites, toggleFavourite } from './favouritesSlice';

type StackProps = NativeStackScreenProps<
  FavouritesStackParamList,
  'FavouritesList'
>;

type FavouritesNavProp = CompositeNavigationProp<
  StackProps['navigation'],
  BottomTabNavigationProp<MainTabParamList>
>;

export function FavouritesScreen({
  navigation,
}: {
  navigation: FavouritesNavProp;
}) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);

  const numColumns = width >= 700 ? 2 : 1;

  const handleOpenDetails = (workId: string) => {
    navigation.navigate('BookDetails', { workId });
  };

  const handleToggleFavourite = (book: BookSummary) => {
    dispatch(toggleFavourite(book));
  };

  const handleExploreBooks = () => {
    navigation.navigate('HomeTab', { screen: 'BookList' });
  };

  if (favourites.length === 0) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <StateView
          mode="empty"
          icon="heart"
          title="Your reading list is empty"
          message="Tap the heart icon on any book to save it here for quick access across app restarts."
          actionLabel="Discover Books"
          onAction={handleExploreBooks}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.summaryBar,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <Text
          style={[
            theme.typography.caption,
            { color: theme.colors.textSecondary },
          ]}
        >
          {favourites.length}{' '}
          {favourites.length === 1 ? 'saved book' : 'saved books'}
        </Text>
      </View>

      <FlatList
        key={`favourites-grid-${numColumns}`}
        data={favourites}
        keyExtractor={item => item.workId}
        numColumns={numColumns}
        columnWrapperStyle={
          numColumns > 1 ? { gap: theme.spacing.md } : undefined
        }
        contentContainerStyle={[
          styles.listContent,
          { padding: theme.spacing.lg, gap: theme.spacing.md },
        ]}
        renderItem={({ item }) => (
          <View style={numColumns > 1 ? styles.gridItem : undefined}>
            <BookCard
              book={item}
              isFavourite
              onPress={handleOpenDetails}
              onToggleFavourite={handleToggleFavourite}
            />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  summaryBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listContent: {
    flexGrow: 1,
  },
  gridItem: {
    flex: 1,
  },
});
