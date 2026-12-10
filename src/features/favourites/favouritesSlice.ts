import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { BookSummary } from '../books/bookUtils';
import { loadFavourites, saveFavourites } from './favouritesStorage';

export interface FavouritesState {
  items: BookSummary[];
  hydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

export const hydrateFavourites = createAsyncThunk<BookSummary[]>(
  'favourites/hydrate',
  async () => {
    return loadFavourites();
  },
);

export const toggleFavourite = createAsyncThunk<
  BookSummary[],
  BookSummary,
  { state: { favourites: FavouritesState } }
>('favourites/toggleAndPersist', async (book, { getState }) => {
  const existing = getState().favourites.items;
  const exists = existing.some(item => item.workId === book.workId);
  const nextItems = exists
    ? existing.filter(item => item.workId !== book.workId)
    : [book, ...existing];
  await saveFavourites(nextItems);
  return nextItems;
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    setFavourites(state, action: PayloadAction<BookSummary[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
    addFavourite(state, action: PayloadAction<BookSummary>) {
      const exists = state.items.some(
        item => item.workId === action.payload.workId,
      );
      if (!exists) {
        state.items.unshift(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.items = state.items.filter(item => item.workId !== action.payload);
    },
    toggleFavouriteLocal(state, action: PayloadAction<BookSummary>) {
      const exists = state.items.some(
        item => item.workId === action.payload.workId,
      );
      if (exists) {
        state.items = state.items.filter(
          item => item.workId !== action.payload.workId,
        );
      } else {
        state.items.unshift(action.payload);
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, state => {
        state.hydrated = true;
      })
      .addCase(toggleFavourite.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const {
  setFavourites,
  addFavourite,
  removeFavourite,
  toggleFavouriteLocal,
} = favouritesSlice.actions;

export const selectFavourites = (state: { favourites: FavouritesState }) =>
  state.favourites.items;

export const selectIsFavourite =
  (workId: string) => (state: { favourites: FavouritesState }) =>
    state.favourites.items.some(item => item.workId === workId);

export default favouritesSlice.reducer;
