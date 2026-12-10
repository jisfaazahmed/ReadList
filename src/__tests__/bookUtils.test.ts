import {
  buildSearchQueryParams,
  extractWorkId,
  getCoverUrl,
  normalizeDescription,
} from '../features/books/bookUtils';

describe('bookUtils', () => {
  describe('extractWorkId', () => {
    it('strips /works/ prefix and trims whitespace', () => {
      expect(extractWorkId('/works/OL45804W')).toBe('OL45804W');
      expect(extractWorkId('OL45804W')).toBe('OL45804W');
      expect(extractWorkId(' /works/OL27448W ')).toBe('OL27448W');
    });
  });

  describe('normalizeDescription', () => {
    it('handles plain string, { value } object, and missing descriptions', () => {
      expect(normalizeDescription('  A classic sci-fi novel.  ')).toBe(
        'A classic sci-fi novel.',
      );
      expect(
        normalizeDescription({ value: '  Wrapped Open Library synopsis. ' }),
      ).toBe('Wrapped Open Library synopsis.');
      expect(normalizeDescription(undefined)).toBe('');
      expect(normalizeDescription(null)).toBe('');
    });
  });

  describe('getCoverUrl', () => {
    it('builds medium and large Open Library cover URLs and returns null when absent', () => {
      expect(getCoverUrl(12345, 'M')).toBe(
        'https://covers.openlibrary.org/b/id/12345-M.jpg',
      );
      expect(getCoverUrl(12345, 'L')).toBe(
        'https://covers.openlibrary.org/b/id/12345-L.jpg',
      );
      expect(getCoverUrl(undefined, 'M')).toBeNull();
      expect(getCoverUrl(0, 'M')).toBeNull();
    });
  });

  describe('buildSearchQueryParams', () => {
    it('defaults to subject:fiction when query is empty and filter is all', () => {
      expect(buildSearchQueryParams('   ', 'all').q).toBe('subject:fiction');
    });

    it('uses selected subject filter when query is empty', () => {
      expect(buildSearchQueryParams('', 'science_fiction').q).toBe(
        'subject:science_fiction',
      );
    });

    it('combines trimmed search text with active filter chip', () => {
      expect(buildSearchQueryParams('  dune  ', 'all').q).toBe('dune');
      expect(buildSearchQueryParams('  dune  ', 'science_fiction').q).toBe(
        'dune subject:science_fiction',
      );
    });
  });
});
