import React, { useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSearchBooksQuery } from '../../api/booksApi';
import { StateView } from '../../components/StateView';
import type { HomeStackParamList } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useTheme } from '../../theme/useTheme';
import {
  selectFavourites,
  toggleFavourite,
} from '../favourites/favouritesSlice';
import { BookCard } from './BookCard';
import { BOOK_FILTERS, BookFilterId, BookSummary } from './bookUtils';
import { FilterChips } from './FilterChips';
import { SearchBar } from './SearchBar';
import { useDebounce } from './useDebounce';

type Props = NativeStackScreenProps<HomeStackParamList, 'BookList'>;

export function HomeScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();

  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<BookFilterId>('all');

  const debouncedSearch = useDebounce(searchText, 400);
  const isDebouncing = searchText.trim() !== debouncedSearch.trim();

  const favourites = useAppSelector(selectFavourites);
  const favouriteIds = useMemo(
    () => new Set(favourites.map(item => item.workId)),
    [favourites],
  );

  const {
    data: books = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useSearchBooksQuery({
    query: debouncedSearch,
    filterId: selectedFilter,
  });

  const numColumns = width >= 700 ? 2 : 1;

  const activeFilterLabel =
    BOOK_FILTERS.find(f => f.id === selectedFilter)?.label ?? 'All';

  const handleOpenDetails = (workId: string) => {
    navigation.navigate('BookDetails', { workId });
  };

  const handleToggleFavourite = (book: BookSummary) => {
    dispatch(toggleFavourite(book));
  };

  const handleClearFilters = () => {
    setSearchText('');
    setSelectedFilter('all');
  };

  const hasActiveFilters =
    debouncedSearch.trim().length > 0 || selectedFilter !== 'all';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.searchSection,
          {
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.sm,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <View style={{ paddingHorizontal: theme.spacing.lg }}>
          <SearchBar
            value={searchText}
            onChangeText={setSearchText}
            isSearching={isDebouncing || (isFetching && !isLoading)}
          />
        </View>

        <View style={{ marginTop: theme.spacing.sm }}>
          <FilterChips
            selectedFilter={selectedFilter}
            onSelectFilter={setSelectedFilter}
          />
        </View>

        {!isLoading && !isError ? (
          <View
            style={[
              styles.resultSummaryRow,
              {
                paddingHorizontal: theme.spacing.lg,
                marginTop: theme.spacing.xs,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textMuted },
              ]}
            >
              {debouncedSearch.trim()
                ? `${books.length} results for "${debouncedSearch.trim()}" · ${activeFilterLabel}`
                : `${books.length} curated books · ${activeFilterLabel}`}
            </Text>
          </View>
        ) : null}
      </View>

      {isLoading ? (
        <StateView
          mode="loading"
          title="Discovering books..."
          message="Fetching titles from Open Library."
        />
      ) : isError && books.length === 0 ? (
        <StateView
          mode="error"
          title="Could not load books"
          message="Please check your internet connection and try again."
          actionLabel="Retry"
          onAction={refetch}
        />
      ) : !isFetching && books.length === 0 ? (
        <StateView
          mode="empty"
          icon="search"
          title="No matching books found"
          message={
            hasActiveFilters
              ? `Nothing matched "${debouncedSearch.trim() || activeFilterLabel}". Try a different keyword or reset your filters.`
              : 'No books were returned right now. Pull down or tap reset to try again.'
          }
          actionLabel="Clear search & filters"
          onAction={handleClearFilters}
        />
      ) : (
        <FlatList
          key={`books-grid-${numColumns}`}
          data={books}
          keyExtractor={item => item.workId}
          numColumns={numColumns}
          columnWrapperStyle={
            numColumns > 1 ? { gap: theme.spacing.md } : undefined
          }
          contentContainerStyle={[
            styles.listContent,
            { padding: theme.spacing.lg, gap: theme.spacing.md },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => {
                refetch();
              }}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
          renderItem={({ item }) => (
            <View style={numColumns > 1 ? styles.gridItem : undefined}>
              <BookCard
                book={item}
                isFavourite={favouriteIds.has(item.workId)}
                onPress={handleOpenDetails}
                onToggleFavourite={handleToggleFavourite}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchSection: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  resultSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listContent: {
    flexGrow: 1,
  },
  gridItem: {
    flex: 1,
  },
});
