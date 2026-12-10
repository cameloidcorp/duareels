import type { Dua, SurahInfo } from '@/types'

let duasCache: Dua[] | null = null
let surahsCache: SurahInfo[] | null = null

export async function loadDuas(): Promise<Dua[]> {
  if (duasCache) return duasCache
  const res = await fetch('./data/duas.json')
  if (!res.ok) throw new Error(`Failed to load duas (${res.status})`)
  duasCache = (await res.json()) as Dua[]
  return duasCache
}

export async function loadSurahs(): Promise<SurahInfo[]> {
  if (surahsCache) return surahsCache
  const res = await fetch('./data/surahs.json')
  if (!res.ok) throw new Error(`Failed to load surahs (${res.status})`)
  surahsCache = (await res.json()) as SurahInfo[]
  return surahsCache
}

/** Fallback recitation CDN (everyayah.com, Alafasy 128kbps) */
export function fallbackAudioUrl(surah: number, verse: number): string {
  const s = String(surah).padStart(3, '0')
  const v = String(verse).padStart(3, '0')
  return `https://everyayah.com/data/Alafasy_128kbps/${s}${v}.mp3`
}

export function duaRef(d: Dua): string {
  return d.v1 === d.v2 ? `${d.s}:${d.v1}` : `${d.s}:${d.v1}–${d.v2}`
}

/**
 * Uniform Fisher–Yates shuffle (crypto-seeded).
 * Every dua appears exactly once per pass through the deck,
 * so all clips carry equal weight in the feed.
 */
export function shuffleDuas(arr: Dua[]): Dua[] {
  const a = arr.slice()
  const rand = new Uint32Array(1)
  for (let i = a.length - 1; i > 0; i--) {
    crypto.getRandomValues(rand)
    const j = rand[0] % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
