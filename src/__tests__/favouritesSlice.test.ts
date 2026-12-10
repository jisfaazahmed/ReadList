import favouritesReducer, {
  addFavourite,
  FavouritesState,
  removeFavourite,
  setFavourites,
  toggleFavouriteLocal,
} from '../features/favourites/favouritesSlice';
import type { BookSummary } from '../features/books/bookUtils';

const sampleBookA: BookSummary = {
  workId: 'OL45804W',
  title: 'Dune',
  authors: ['Frank Herbert'],
  firstPublishYear: 1965,
  coverId: 12345,
  subjects: ['Science Fiction'],
};

const sampleBookB: BookSummary = {
  workId: 'OL27448W',
  title: 'The Hobbit',
  authors: ['J.R.R. Tolkien'],
  firstPublishYear: 1937,
  coverId: 67890,
  subjects: ['Fantasy'],
};

describe('favouritesSlice reducer', () => {
  const initialState: FavouritesState = {
    items: [],
    hydrated: false,
  };

  it('adds a favourite and prevents duplicate entries for the same workId', () => {
    const afterFirstAdd = favouritesReducer(
      initialState,
      addFavourite(sampleBookA),
    );
    expect(afterFirstAdd.items).toHaveLength(1);
    expect(afterFirstAdd.items[0].workId).toBe('OL45804W');

    const afterDuplicateAdd = favouritesReducer(
      afterFirstAdd,
      addFavourite(sampleBookA),
    );
    expect(afterDuplicateAdd.items).toHaveLength(1);
  });

  it('removes a favourite by workId', () => {
    const populated: FavouritesState = {
      items: [sampleBookA, sampleBookB],
      hydrated: true,
    };
    const next = favouritesReducer(populated, removeFavourite('OL45804W'));
    expect(next.items).toHaveLength(1);
    expect(next.items[0].workId).toBe('OL27448W');
  });

  it('toggles a book into and out of favourites', () => {
    const added = favouritesReducer(
      initialState,
      toggleFavouriteLocal(sampleBookA),
    );
    expect(added.items).toHaveLength(1);

    const removed = favouritesReducer(added, toggleFavouriteLocal(sampleBookA));
    expect(removed.items).toHaveLength(0);
  });

  it('hydrates favourites and marks state as hydrated via setFavourites', () => {
    const hydrated = favouritesReducer(
      initialState,
      setFavourites([sampleBookA, sampleBookB]),
    );
    expect(hydrated.hydrated).toBe(true);
    expect(hydrated.items.map(b => b.workId)).toEqual(['OL45804W', 'OL27448W']);
  });
});
