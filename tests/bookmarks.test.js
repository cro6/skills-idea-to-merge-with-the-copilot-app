import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeBookmarks, formatBookmark, normalizeBookmarkUrl } from '../src/lib/bookmarks.js';

test('scheme-less and explicit HTTPS URLs normalize to the same saved value', () => {
  assert.equal(
    normalizeBookmarkUrl('www.example.com/path'),
    normalizeBookmarkUrl('https://www.example.com/path'),
  );
});

test('normalization preserves an explicitly supplied HTTP scheme', () => {
  assert.equal(normalizeBookmarkUrl('http://example.com'), 'http://example.com');
});

test('empty, corrupted, legacy, and non-array storage values recover as empty lists', () => {
  const legacy = JSON.stringify(['https://example.com', { link: 'https://example.com', shortCode: 'old' }]);

  for (const rawValue of [null, '', 'not json', legacy, JSON.stringify({ url: 'https://example.com' })]) {
    assert.doesNotThrow(() => decodeBookmarks(rawValue));
    assert.deepEqual(decodeBookmarks(rawValue), []);
  }
});

test('loading drops malformed entries and returns fresh normalized bookmark objects', () => {
  const decoded = decodeBookmarks(JSON.stringify([
    { url: 'example.com', slug: 'mona-7fk2', extra: 'untrusted' },
    { url: 'javascript:alert(1)', slug: 'mona-1234' },
    { url: 'https://example.com', slug: 'invalid' },
    null,
  ]));

  assert.deepEqual(decoded, [{ url: 'https://example.com', slug: 'mona-7fk2' }]);
});

test('saved bookmarks use the exact visible URL and slug separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
