import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from './tokens';

const THEME_STORAGE_KEY = '@readlist/theme_mode';

export async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Non-fatal persistence failure; keep in-memory state responsive.
  }
}
