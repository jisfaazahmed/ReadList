import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  BookDetail,
  BookFilterId,
  BookSummary,
  buildSearchQueryParams,
  extractWorkId,
  normalizeDescription,
} from '../features/books/bookUtils';

interface OpenLibrarySearchDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  subject?: string[];
  ratings_average?: number;
  edition_count?: number;
}

interface OpenLibrarySearchResponse {
  numFound?: number;
  docs?: OpenLibrarySearchDoc[];
}

interface OpenLibraryWorkResponse {
  key?: string;
  title?: string;
  description?: string | { value?: string };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: Array<{
    author?: {
      key?: string;
    };
  }>;
}

interface OpenLibraryAuthorResponse {
  name?: string;
}

export interface SearchBooksArgs {
  query: string;
  filterId: BookFilterId;
}

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org',
  }),
  endpoints: builder => ({
    searchBooks: builder.query<BookSummary[], SearchBooksArgs>({
      query: ({ query, filterId }) => {
        const params = buildSearchQueryParams(query, filterId);
        return {
          url: '/search.json',
          params,
        };
      },
      transformResponse: (response: OpenLibrarySearchResponse): BookSummary[] => {
        const docs = response.docs ?? [];
        const seen = new Set<string>();
        const books: BookSummary[] = [];

        for (const doc of docs) {
          if (!doc.key || !doc.title) {
            continue;
          }
          const workId = extractWorkId(doc.key);
          if (!workId || seen.has(workId)) {
            continue;
          }
          seen.add(workId);

          books.push({
            workId,
            title: doc.title,
            authors: doc.author_name ?? ['Unknown author'],
            firstPublishYear: doc.first_publish_year,
            coverId: doc.cover_i,
            subjects: (doc.subject ?? []).slice(0, 4),
            ratingsAverage: doc.ratings_average,
            editionCount: doc.edition_count,
          });
        }

        return books;
      },
    }),
    getBookDetails: builder.query<BookDetail, string>({
      async queryFn(workId, _queryApi, _extraOptions, baseQuery) {
        const cleanId = extractWorkId(workId);
        const workResult = await baseQuery(`/works/${cleanId}.json`);
        if (workResult.error) {
          return { error: workResult.error };
        }

        const workData = workResult.data as OpenLibraryWorkResponse;
        const authorKeys = (workData.authors ?? [])
          .map(entry => entry.author?.key)
          .filter((key): key is string => Boolean(key));

        const authors: string[] = [];
        if (authorKeys.length > 0) {
          const primaryAuthorKey = authorKeys[0];
          const authorRes = await baseQuery(`${primaryAuthorKey}.json`);
          if (!authorRes.error && authorRes.data) {
            const authorData = authorRes.data as OpenLibraryAuthorResponse;
            if (authorData.name) {
              authors.push(authorData.name);
            }
          }
        }

        const coverId = workData.covers?.find(id => typeof id === 'number' && id > 0);
        const description = normalizeDescription(workData.description);

        return {
          data: {
            workId: cleanId,
            title: workData.title ?? 'Untitled Book',
            description:
              description || 'No description is available for this edition.',
            authors: authors.length > 0 ? authors : ['Author information unavailable'],
            coverId,
            subjects: (workData.subjects ?? []).slice(0, 10),
            firstPublishDate: workData.first_publish_date,
          },
        };
      },
    }),
  }),
});

export const { useSearchBooksQuery, useGetBookDetailsQuery } = booksApi;
