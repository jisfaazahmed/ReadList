import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode } from './tokens';
import { loadThemeMode, saveThemeMode } from './themeStorage';

export interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'light',
  hydrated: false,
};

export const hydrateTheme = createAsyncThunk<ThemeMode>(
  'theme/hydrate',
  async () => {
    return loadThemeMode();
  },
);

export const toggleAndPersistTheme = createAsyncThunk<
  ThemeMode,
  void,
  { state: { theme: ThemeState } }
>('theme/toggleAndPersist', async (_, { getState }) => {
  const nextMode: ThemeMode =
    getState().theme.mode === 'dark' ? 'light' : 'dark';
  await saveThemeMode(nextMode);
  return nextMode;
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
      state.hydrated = true;
    },
    toggleThemeMode(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateTheme.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateTheme.rejected, state => {
        state.hydrated = true;
      })
      .addCase(toggleAndPersistTheme.fulfilled, (state, action) => {
        state.mode = action.payload;
      });
  },
});

export const { setThemeMode, toggleThemeMode } = themeSlice.actions;
export default themeSlice.reducer;
