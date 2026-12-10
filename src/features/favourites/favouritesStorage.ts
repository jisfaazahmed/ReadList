import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BookSummary } from '../books/bookUtils';

const FAVOURITES_STORAGE_KEY = '@readlist/favourites_v1';

export async function loadFavourites(): Promise<BookSummary[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is BookSummary =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as BookSummary).workId === 'string' &&
        typeof (item as BookSummary).title === 'string',
    );
  } catch {
    return [];
  }
}

export async function saveFavourites(items: BookSummary[]): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Non-fatal persistence failure; keep in-memory state intact.
  }
}
