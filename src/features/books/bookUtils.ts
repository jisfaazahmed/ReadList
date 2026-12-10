export type BookFilterId =
  | 'all'
  | 'fiction'
  | 'science_fiction'
  | 'mystery'
  | 'fantasy'
  | 'history'
  | 'biography';

export interface BookFilterOption {
  id: BookFilterId;
  label: string;
  subjectSlug?: string;
}

export const BOOK_FILTERS: readonly BookFilterOption[] = [
  { id: 'all', label: 'All' },
  { id: 'fiction', label: 'Fiction', subjectSlug: 'fiction' },
  {
    id: 'science_fiction',
    label: 'Sci-Fi',
    subjectSlug: 'science_fiction',
  },
  { id: 'mystery', label: 'Mystery', subjectSlug: 'mystery' },
  { id: 'fantasy', label: 'Fantasy', subjectSlug: 'fantasy' },
  { id: 'history', label: 'History', subjectSlug: 'history' },
  { id: 'biography', label: 'Biography', subjectSlug: 'biography' },
];

export interface BookSummary {
  workId: string;
  title: string;
  authors: string[];
  firstPublishYear?: number;
  coverId?: number;
  subjects: string[];
  ratingsAverage?: number;
  editionCount?: number;
}

export interface BookDetail {
  workId: string;
  title: string;
  description: string;
  authors: string[];
  coverId?: number;
  subjects: string[];
  firstPublishDate?: string;
}

export function extractWorkId(key: string): string {
  return key.trim().replace(/^\/works\//, '').replace(/^\//, '').trim();
}

export function getCoverUrl(
  coverId?: number,
  size: 'M' | 'L' = 'M',
): string | null {
  if (!coverId || coverId <= 0) {
    return null;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

export function normalizeDescription(
  desc?: string | { value?: string } | null,
): string {
  if (!desc) {
    return '';
  }
  if (typeof desc === 'string') {
    return desc.trim();
  }
  if (typeof desc === 'object' && typeof desc.value === 'string') {
    return desc.value.trim();
  }
  return '';
}

export function buildSearchQueryParams(
  rawQuery: string,
  filterId: BookFilterId,
): { q: string; limit: number; fields: string } {
  const trimmed = rawQuery.trim();
  const filter = BOOK_FILTERS.find(item => item.id === filterId);
  const subjectClause = filter?.subjectSlug
    ? `subject:${filter.subjectSlug}`
    : '';

  let q = 'subject:fiction';
  if (trimmed && subjectClause) {
    q = `${trimmed} ${subjectClause}`;
  } else if (trimmed) {
    q = trimmed;
  } else if (subjectClause) {
    q = subjectClause;
  }

  return {
    q,
    limit: 20,
    fields:
      'key,title,author_name,first_publish_year,cover_i,subject,ratings_average,edition_count',
  };
}
