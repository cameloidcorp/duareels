export interface DuaVerse {
  /** verse number within the surah */
  n: number
  /** Uthmani Arabic text */
  t: string
  /** primary recitation URL (ar.alafasy, 128kbps) */
  au: string
}

export type Seal =
  | 'Recommended Supplication'
  | 'Command & Teaching'
  | 'Historical Report'
  | 'Condemned · Deficient'

export interface Dua {
  id: number
  /** surah number */
  s: number
  /** first / last verse of the passage */
  v1: number
  v2: number
  surahEn: string
  surahAr: string
  surahTr: string
  revelation: string
  title: string
  seal: Seal
  verses: DuaVerse[]
  translation: string
  speaker: string
  concerns: string
  context: string
}

export interface SurahInfo {
  s: number
  en: string
  ar: string
  tr: string
  rev: string
  count: number
  /** id of the surah's first dua in the feed */
  first: number
}
