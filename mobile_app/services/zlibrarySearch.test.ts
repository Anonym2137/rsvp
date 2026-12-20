import { readFileSync } from 'fs'
import { join } from 'path'
import { buildSearchUrl, buildBookUrl, parseZLibrarySearchResults } from './zlibrarySearch'

test('encodes query and selected filters on the chosen mirror', () => {
  const url = new URL(buildSearchUrl('Żółw & Austen', 'epub', 'pl', 'newest', 'https://z-library.sk'))
  expect(url.origin).toBe('https://z-library.sk')
  expect(url.pathname).toBe(`/s/${encodeURIComponent('Żółw & Austen')}`)
  expect(url.searchParams.get('extensions[]')).toBe('EPUB')
  expect(url.searchParams.get('languages[]')).toBe('polish')
  expect(url.searchParams.get('order')).toBe('date')
})

test('omits filters when empty', () => {
  const url = new URL(buildSearchUrl('Dune', '', '', 'relevance', 'https://z-library.sk'))
  expect(url.searchParams.get('extensions[]')).toBeNull()
  expect(url.searchParams.get('languages[]')).toBeNull()
  expect(url.searchParams.get('order')).toBe('bestmatch')
})

test('opens book details on the mirror used for search', () => {
  expect(buildBookUrl('/book/abc/pride.html', 'https://z-library.sk')).toBe('https://z-library.sk/book/abc/pride.html')
  expect(buildBookUrl('https://z-lib.gl/book/abc/pride.html', 'https://z-lib.sk')).toBe('https://z-lib.sk/book/abc/pride.html')
  expect(buildBookUrl('https://example.com/book/abc', 'https://z-library.sk')).toBe('https://example.com/book/abc')
})

test('extracts book metadata from z-bookcard elements', () => {
  const html = '<z-bookcard id="1" href="/book/abc/pride.html" extension="epub" filesize="1.2 MB" language="English"><img data-src="https://example.com/cover.jpg" /><div slot="title">Pride &amp; Prejudice</div><div slot="author">Jane Austen</div></z-bookcard>'
  expect(parseZLibrarySearchResults(html)).toEqual([{
    id: '/book/abc/pride.html',
    title: 'Pride & Prejudice',
    author: 'Jane Austen',
    cover: 'https://example.com/cover.jpg',
    details: 'EPUB · 1.2 MB · English',
  }])
})

test('parses the current live Z-Library search layout', () => {
  const html = readFileSync(join(__dirname, '../tests/fixtures/zlibrary-search.html'), 'utf8')
  const results = parseZLibrarySearchResults(html)
  expect(results.length).toBeGreaterThanOrEqual(10)
  const gra = results.find(result => result.title.toLowerCase().includes('gra o tron'))
  expect(gra).toBeTruthy()
  expect(gra!.id).toMatch(/^\/book\//)
  expect(gra!.author.toLowerCase()).toContain('martin')
  expect(results.find(result => result.details?.includes('·'))).toBeTruthy()
})
