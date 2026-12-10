import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../api/authApi';
import { booksApi } from '../../api/booksApi';
import { clearAuthToken, getAuthToken } from './tokenStorage';
import type { AuthUser } from './types';

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isBootstrapping: true,
  error: null,
};

export const bootstrapAuth = createAsyncThunk<AuthUser | null>(
  'auth/bootstrap',
  async (_, { dispatch }) => {
    const token = await getAuthToken();
    if (!token) {
      return null;
    }
    try {
      const result = await dispatch(
        authApi.endpoints.getCurrentUser.initiate(token, {
          forceRefetch: true,
        }),
      );
      if (result.data) {
        return result.data;
      }
      await clearAuthToken();
      return null;
    } catch {
      await clearAuthToken();
      return null;
    }
  },
);

export const logoutUser = createAsyncThunk<void>(
  'auth/logout',
  async (_, { dispatch }) => {
    await clearAuthToken();
    dispatch(authApi.util.resetApiState());
    dispatch(booksApi.util.resetApiState());
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(bootstrapAuth.pending, state => {
        state.isBootstrapping = true;
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        state.isBootstrapping = false;
      })
      .addCase(bootstrapAuth.rejected, state => {
        state.user = null;
        state.isAuthenticated = false;
        state.isBootstrapping = false;
      })
      .addCase(logoutUser.fulfilled, state => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { setCredentials, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
