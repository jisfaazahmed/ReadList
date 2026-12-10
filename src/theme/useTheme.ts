import { useCallback, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleAndPersistTheme } from './themeSlice';
import { getTheme, Theme } from './tokens';

export function useTheme(): {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
} {
  const dispatch = useAppDispatch();
  const mode = useAppSelector(state => state.theme.mode);

  const theme = useMemo(() => getTheme(mode), [mode]);

  const toggleTheme = useCallback(() => {
    dispatch(toggleAndPersistTheme());
  }, [dispatch]);

  return {
    theme,
    isDark: mode === 'dark',
    toggleTheme,
  };
}
