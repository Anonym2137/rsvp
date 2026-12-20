/**
 * Z-Library search service.
 * HTML is provided by SearchWebViewBridge (WebView) which resolves the JS challenge.
 * This module only contains pure URL building and parsing logic — no network calls.
 */
import type { SearchResult } from '../types'

// Z-Library rotates domains under legal pressure. Keep an ordered list of
// mirrors; callers fall back to the next one when a WebView fails to load.
export const ZLIBRARY_MIRRORS = [
  'https://z-library.sk',
  'https://z-lib.sk',
  'https://z-lib.fm',
  'https://z-lib.gd',
] as const

// Primary mirror (kept for backward compatibility).
export const ZLIBRARY_BASE = ZLIBRARY_MIRRORS[0]

const LANGUAGE_VALUES: Record<string, string> = {
  ar: 'arabic',
  hy: 'armenian',
  az: 'azerbaijani',
  bn: 'bengali',
  zh: 'chinese',
  nl: 'dutch',
  en: 'english',
  fr: 'french',
  ka: 'georgian',
  de: 'german',
  el: 'greek',
  hi: 'hindi',
  id: 'indonesian',
  it: 'italian',
  ja: 'japanese',
  ko: 'korean',
  ms: 'malaysian',
  ps: 'pashto',
  pl: 'polish',
  pt: 'portuguese',
  ru: 'russian',
  sr: 'serbian',
  es: 'spanish',
  te: 'telugu',
  th: 'thai',
  tr: 'turkish',
  uk: 'ukrainian',
  ur: 'urdu',
  vi: 'vietnamese',
}

const SORT_VALUES: Record<string, string> = {
  '': 'bestmatch',
  relevance: 'bestmatch',
  newest: 'date',
  oldest: 'year',
  largest: 'filesize',
  smallest: 'filesizeA',
}

/** Build the search URL for a given query + format/author filters */
export function buildSearchUrl(
  query: string,
  format: string = 'epub',
  lang: string = '',
  sort: string = '',
  base: string = ZLIBRARY_BASE,
): string {
  const params = new URLSearchParams()
  const ext = format.trim()
  if (ext) params.set('extensions[]', ext.toUpperCase())
  const language = LANGUAGE_VALUES[lang.trim().toLowerCase()]
  if (lang && !language) params.set('languages[]', lang.trim().toLowerCase())
  else if (language) params.set('languages[]', language)
  const order = SORT_VALUES[sort.trim().toLowerCase()]
  if (order) params.set('order', order)
  const qs = params.toString()
  const path = `${base}/s/${encodeURIComponent(query)}`
  return qs ? `${path}?${qs}` : path
}

/** Build the book page URL from a relative path (e.g. /book/abc/title.html) */
export function buildBookUrl(path: string, base: string = ZLIBRARY_BASE): string {
  if (path.startsWith('http')) {
    // Normalize ANY z-library/z-lib/1lib host prefix (incl. stale mirrors)
    // to the chosen live base. Foreign hosts are left alone.
    const m = path.match(/^https?:\/\/(?:[^/]*\.)?(?:z-library|z-lib|1lib)\.[a-z]+(?=\/)/i)
    if (m) {
      path = path.slice(m[0].length)
    } else {
      return path
    }
  }
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

// ── Parsers ────────────────────────────────────────────────────────

/**
 * Parse search results from Z-Library HTML.
 * Z-Library renders each result as a <z-bookcard> custom element.
 */
export function parseZLibrarySearchResults(html: string, base: string = ZLIBRARY_BASE): SearchResult[] {
  const results: SearchResult[] = []
  const cardRegex = /<z-bookcard\b([^>]*)>([\s\S]*?)<\/z-bookcard>/gi
  let match: RegExpExecArray | null

  while ((match = cardRegex.exec(html)) !== null) {
    const attrs = match[1]
    const inner = match[2]

    const href = readAttr(attrs, 'href')
    const id = href || readAttr(attrs, 'id')
    if (!id || results.some(result => result.id === id)) continue

    const titleSlot = inner.match(/<[^>]*\bslot=["']title["'][^>]*>([\s\S]*?)<\/[^>]+>/i)
    const title = stripTags(titleSlot?.[1] ?? '') || readAttr(attrs, 'name')
    if (!title) continue

    const authorSlot = inner.match(/<[^>]*\bslot=["']authors?["'][^>]*>([\s\S]*?)<\/[^>]+>/i)
    const author = stripTags(authorSlot?.[1] ?? '') || readAttr(attrs, 'authors') || 'Unknown'

    const imgMatch =
      inner.match(/<img\b[^>]*\bdata-src=["']([^"']+)["']/i) ||
      inner.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)
    const rawCover = imgMatch?.[1] ?? null
    const cover =
      rawCover && !rawCover.includes('cover-not-exists')
        ? resolveUrl(rawCover, base)
        : null

    const extension = readAttr(attrs, 'extension')
    const filesize = readAttr(attrs, 'filesize') || readAttr(attrs, 'filesizeString')
    const language = readAttr(attrs, 'language')
    const details = [
      extension ? extension.toUpperCase() : '',
      filesize,
      language,
    ].filter(Boolean).join(' · ') || null

    results.push({ id, title, author, cover, details })
  }

  return results.slice(0, 20)
}

// ── Helpers ───────────────────────────────────────────────────────

function readAttr(attrs: string, name: string): string {
  const m = attrs.match(new RegExp(`\\b${name}=["']([^"']*)["']`, 'i'))
  return m ? decodeEntities(m[1]).trim() : ''
}

function resolveUrl(url: string, base: string): string {
  if (/^https?:\/\//i.test(url)) return url
  return `${base}${url.startsWith('/') ? url : `/${url}`}`
}

function decodeEntities(html: string): string {
  return html
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
}
