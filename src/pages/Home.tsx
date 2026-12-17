import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Info,
  Landmark,
  Library,
  MessageSquare,
  MoonStar,
  ScrollText,
  Search,
  Shuffle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { tabs, type TabId } from '@/data/library'

const favoritesKey = 'quranic-duas-library-favorites'
const noFavorites: string[] = []

const WINDOW = 21
const MIDDLE = 10
const MARGIN = 5
const REANCHOR_ROUNDS = 1000

const tabIcons: Record<TabId, typeof BookOpen> = {
  duas: BookOpen,
  verses: ScrollText,
  prophetic: MessageSquare,
  seerah: MoonStar,
  canonical: Landmark,
  encyclopedia: Library,
}

type DuaVerse = {
  n: number
  t: string
}

type DuaEntry = {
  id: number
  s: number
  v1: number
  v2: number
  surahEn: string
  surahAr: string
  surahTr: string
  title: string
  seal: string
  verses: DuaVerse[]
  translation: string
  speaker?: string
  concerns?: string
  context: string
}

type QuranClip = {
  id: string
  s: number
  v: number
  surahEn: string
  surahTr: string
  rev: string
  t: string
  en: string
}

type FeedItem = {
  key: string
  title: string
  source: string
  sourceUrl?: string
  summary: string
  context: string
  license: string
  grade?: string
  seal?: string
  speaker?: string
  concerns?: string
  tags: string[]
  arabic?: string
  original?: string
  translation?: string
  excerpt?: string
  verses?: DuaVerse[]
  searchText?: string
}

type ShardClip = {
  id: string
  collection: string
  author?: string
  book?: string
  bookName?: string
  ref: string
  narrator?: string
  text: string
  arabic?: string
  duaText?: string
  duaArabic?: string
  prophetSaid?: string
  grades?: { scholar: string; grade: string }[]
  type?: string
  title?: string
}

type ShardManifest = {
  tabs: Partial<Record<TabId, { files: { file: string; count: number }[]; clips: number }>>
}

const shardTabs: TabId[] = ['prophetic', 'seerah', 'canonical', 'encyclopedia']

const sealLabels: Record<string, string> = {
  'prophetic-dua': 'Prophetic Dua',
  history: 'Seerah & History',
  fiqh: 'Fiqh Manual',
  tafsir: 'Tafsir',
  creed: 'Islamic Creed',
  devotional: "Faza'il-e-A'maal",
  encyclopedia: 'Encyclopedia',
  mythology: 'Mythology',
  'visual-essay': 'Visual Essay',
}

function mapShard(clip: ShardClip): FeedItem {
  const seal = sealLabels[clip.type ?? ''] ?? 'Hadith'
  const title = clip.title ?? clip.bookName ?? clip.ref
  const grade = clip.grades?.length
    ? clip.grades.map((g) => (g.scholar && g.scholar !== '—' ? `${g.scholar}: ${g.grade}` : g.grade)).join('; ')
    : undefined
  const summary = clip.narrator
    ? `Reported by ${clip.narrator}.${clip.prophetSaid === 'True' ? ' The Prophet ﷺ said this.' : ''}`
    : `From ${clip.collection}.`
  const contextParts = [
    clip.collection,
    clip.author ?? '',
    clip.book && clip.book !== 'None' ? `Book ${clip.book}${clip.bookName ? `: ${clip.bookName}` : ''}` : '',
    clip.ref,
  ].filter(Boolean)
  const tags = [clip.collection, seal].filter(Boolean)
  const arabic = clip.duaArabic && clip.duaArabic.length < (clip.arabic?.length ?? 0) ? clip.duaArabic : clip.arabic
  const searchText = [title, clip.ref, clip.collection, clip.text, clip.duaText ?? '', arabic ?? '', contextParts.join(' ')]
    .join(' ')
    .toLowerCase()
  return {
    key: clip.id,
    title,
    source: clip.ref,
    summary,
    context: contextParts.join('\n'),
    license: 'Personal-use library copy compiled from your private source collection; not for redistribution.',
    grade,
    seal,
    tags,
    arabic,
    translation: clip.duaText,
    excerpt: clip.text,
    searchText,
  }
}

function randomUnit() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const value = crypto.getRandomValues(new Uint32Array(1))[0]
    return value / 4294967296
  }
  return Math.random()
}

function shuffleUniform<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomUnit() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function loadFavorites() {
  if (typeof window === 'undefined') return [] as string[]
  try {
    const raw = window.localStorage.getItem(favoritesKey)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return [] as string[]
  }
}

function mapDua(entry: DuaEntry): FeedItem {
  const ref = entry.v1 === entry.v2 ? `${entry.s}:${entry.v1}` : `${entry.s}:${entry.v1}-${entry.v2}`
  return {
    key: `dua-${entry.id}`,
    title: entry.title,
    source: `${entry.surahEn} ${ref}`,
    sourceUrl: `https://quran.com/${entry.s}/${entry.v1}`,
    summary: entry.translation,
    context: `${entry.context}${entry.speaker ? `\n\nSpeaker: ${entry.speaker}` : ''}${entry.concerns ? `\n\nWhom it concerns: ${entry.concerns}` : ''}`,
    license: 'Arabic Quran text is public domain. Translation and context come from the project treasury PDF and should be reviewed before public distribution.',
    seal: entry.seal,
    speaker: entry.speaker,
    concerns: entry.concerns,
    tags: [entry.surahEn, entry.surahTr, entry.seal],
    verses: entry.verses,
  }
}

function mapQuranVerse(clip: QuranClip): FeedItem {
  return {
    key: clip.id,
    title: `${clip.surahEn} · ${clip.s}:${clip.v}`,
    source: `Quran ${clip.s}:${clip.v}`,
    sourceUrl: `https://quran.com/${clip.s}/${clip.v}`,
    summary: 'Full-Quran set: standard Arabic text with Pickthall’s public-domain translation. This verse has no treasury analysis.',
    context: `${clip.surahEn} (${clip.surahTr}) is a ${clip.rev} surah; this is verse ${clip.v}. Part of the full-Quran coverage: every ayah appears exactly once across the two Quran tabs.`,
    license:
      'Arabic: verified digital text from the Tanzil project (CC BY 3.0) of the public-domain Quranic text. Translation: Muhammad Marmaduke Pickthall, The Meaning of the Glorious Koran (1930), public domain.',
    seal: 'Quranic verse',
    tags: [clip.surahEn, clip.surahTr, clip.rev],
    verses: [{ n: clip.v, t: clip.t }],
    translation: clip.en,
  }
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>('duas')
  const [query, setQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites())
  const [openId, setOpenId] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [duaItems, setDuaItems] = useState<FeedItem[]>([])
  const [quranItems, setQuranItems] = useState<FeedItem[]>([])
  const [dataLoaded, setDataLoaded] = useState(false)
  const [duaError, setDuaError] = useState<string | null>(null)
  const [shardItems, setShardItems] = useState<Partial<Record<TabId, FeedItem[]>>>({})
  const [shardProgress, setShardProgress] = useState<{ tab: TabId; loaded: number; total: number } | null>(null)
  const [shardError, setShardError] = useState<string | null>(null)
  const [shardRetry, setShardRetry] = useState(0)
  const manifestRef = useRef<Promise<ShardManifest> | null>(null)
  const requestedRef = useRef<Set<TabId>>(new Set())
  const [shuffleRound, setShuffleRound] = useState(0)
  const [firstVirtual, setFirstVirtual] = useState(0)
  const feedRef = useRef<HTMLDivElement | null>(null)
  const adjustingRef = useRef(false)
  const scrollTickRef = useRef(false)
  const pendingRef = useRef<{ v: number; r: number } | null>(null)

  useEffect(() => {
    window.localStorage.setItem(favoritesKey, JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('data/duas.json').then((response) => {
        if (!response.ok) throw new Error(`Failed to load duas: ${response.status}`)
        return response.json() as Promise<DuaEntry[]>
      }),
      fetch('data/quran-full.json').then((response) => {
        if (!response.ok) throw new Error(`Failed to load the full-Quran set: ${response.status}`)
        return response.json() as Promise<QuranClip[]>
      }),
    ])
      .then(([entries, clips]) => {
        if (cancelled) return
        setDuaItems(entries.map(mapDua))
        setQuranItems(clips.map(mapQuranVerse))
        setDataLoaded(true)
      })
      .catch((error: unknown) => {
        if (!cancelled) setDuaError(error instanceof Error ? error.message : 'Failed to load Quran data')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const baseItems = useMemo(() => {
    if (activeTab === 'duas') return duaItems.filter((item) => item.seal === 'Recommended Supplication')
    if (activeTab === 'verses')
      return [...duaItems.filter((item) => item.seal && item.seal !== 'Recommended Supplication'), ...quranItems]
    return shardItems[activeTab] ?? []
  }, [activeTab, duaItems, quranItems, shardItems])

  useEffect(() => {
    if (!shardTabs.includes(activeTab) || requestedRef.current.has(activeTab)) return
    requestedRef.current.add(activeTab)
    const tab = activeTab
    let cancelled = false
    if (!manifestRef.current) {
      manifestRef.current = fetch('data/shards/manifest.json').then((response) => {
        if (!response.ok) throw new Error(`Failed to load the shard manifest: ${response.status}`)
        return response.json() as Promise<ShardManifest>
      })
    }
    manifestRef.current
      .then(async (manifest) => {
        const entry = manifest.tabs[tab]
        if (!entry) throw new Error('This tab has no shard data yet')
        const total = entry.files.length
        const results: ShardClip[][] = new Array(total)
        let loaded = 0
        setShardProgress({ tab, loaded: 0, total })
        await Promise.all(
          entry.files.map((meta, index) =>
            fetch(`data/shards/${meta.file}`)
              .then((response) => {
                if (!response.ok) throw new Error(`Failed to load ${meta.file}: ${response.status}`)
                return response.json() as Promise<ShardClip[]>
              })
              .then((clips) => {
                results[index] = clips
                loaded += 1
                if (!cancelled) setShardProgress({ tab, loaded, total })
              }),
          ),
        )
        if (cancelled) return
        const items: FeedItem[] = []
        for (const clips of results) for (const clip of clips) items.push(mapShard(clip))
        setShardItems((previous) => ({ ...previous, [tab]: items }))
        setShardProgress(null)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        requestedRef.current.delete(tab)
        setShardProgress(null)
        setShardError(error instanceof Error ? error.message : 'Failed to load this tab')
      })
    return () => {
      cancelled = true
    }
  }, [activeTab, shardRetry])

  const favoritesForFilter = favoritesOnly ? favorites : noFavorites

  const deck = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = baseItems.filter((item) => {
      if (favoritesOnly && !favoritesForFilter.includes(item.key)) return false
      if (!needle) return true
      if (item.searchText) return item.searchText.includes(needle)
      const haystack = [
        item.title,
        item.summary,
        item.source,
        item.context,
        item.license,
        item.seal ?? '',
        item.speaker ?? '',
        item.concerns ?? '',
        ...(item.tags ?? []),
        item.arabic ?? '',
        item.original ?? '',
        item.translation ?? '',
        item.excerpt ?? '',
        ...(item.verses?.map((verse) => verse.t) ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
    return shuffleUniform(filtered)
  }, [baseItems, favoritesForFilter, favoritesOnly, query, shuffleRound])

  const renderItems = useMemo(() => {
    if (deck.length === 0) return [] as { item: FeedItem; virtual: number; deckIndex: number }[]
    const items = [] as { item: FeedItem; virtual: number; deckIndex: number }[]
    for (let i = 0; i < WINDOW; i += 1) {
      const virtual = firstVirtual + i
      const deckIndex = ((virtual % deck.length) + deck.length) % deck.length
      items.push({ item: deck[deckIndex], virtual, deckIndex })
    }
    return items
  }, [deck, firstVirtual])

  useEffect(() => {
    setOpenId(null)
    setCurrentIndex(0)
    const start = deck.length > 0 ? deck.length * REANCHOR_ROUNDS - MIDDLE : 0
    pendingRef.current = deck.length > 0 ? { v: start + MIDDLE, r: 0 } : null
    setFirstVirtual(start)
  }, [deck])

  useLayoutEffect(() => {
    const feed = feedRef.current
    const pending = pendingRef.current
    if (!feed || !pending || deck.length === 0) return
    pendingRef.current = null
    adjustingRef.current = true
    const el = feed.querySelector(`article[data-virtual="${pending.v}"]`)
    if (el) feed.scrollTo({ top: (el as HTMLElement).offsetTop + pending.r, behavior: 'auto' })
    setCurrentIndex(((pending.v % deck.length) + deck.length) % deck.length)
    requestAnimationFrame(() => {
      adjustingRef.current = false
    })
  }, [renderItems, deck.length])

  function toggleFavorite(key: string) {
    setFavorites((previous) => (previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key]))
  }

  function toggleSearch() {
    if (showSearch) setQuery('')
    setShowSearch((value) => !value)
  }

  function clearSearch() {
    setQuery('')
    setShowSearch(false)
  }

  function showAllClips() {
    clearSearch()
    setFavoritesOnly(false)
  }

  function reshuffle() {
    setOpenId(null)
    setCurrentIndex(0)
    setShuffleRound((round) => round + 1)
  }

  function goToClip(direction: 1 | -1) {
    const feed = feedRef.current
    if (!feed || deck.length === 0) return
    const articles = Array.from(feed.querySelectorAll('article'))
    if (articles.length === 0) return
    const top = feed.scrollTop
    let pos = articles.findIndex((article, i) => {
      const next = articles[i + 1]
      return top >= article.offsetTop - 8 && (!next || top < next.offsetTop - 8)
    })
    if (pos === -1) pos = top < articles[0].offsetTop ? 0 : articles.length - 1
    const targetPos = pos + direction
    if (targetPos >= 0 && targetPos < articles.length) {
      feed.scrollTo({ top: (articles[targetPos] as HTMLElement).offsetTop, behavior: 'smooth' })
    } else {
      pendingRef.current = { v: firstVirtual + targetPos, r: 0 }
      setFirstVirtual((value) => value + targetPos - MIDDLE)
    }
  }

  function reconcileScroll() {
    const feed = feedRef.current
    if (!feed || deck.length === 0) return
    const articles = Array.from(feed.querySelectorAll('article'))
    if (articles.length === 0) return
    const top = feed.scrollTop
    let pos = articles.findIndex((article, i) => {
      const next = articles[i + 1]
      return top >= article.offsetTop - 8 && (!next || top < next.offsetTop - 8)
    })
    if (pos === -1) pos = top < articles[0].offsetTop ? 0 : articles.length - 1
    const virtual = firstVirtual + pos
    setCurrentIndex(((virtual % deck.length) + deck.length) % deck.length)
    if (pos < MARGIN || pos > articles.length - 1 - MARGIN) {
      pendingRef.current = { v: virtual, r: top - (articles[pos] as HTMLElement).offsetTop }
      setFirstVirtual((value) => value + pos - MIDDLE)
    }
  }

  function handleScroll() {
    if (adjustingRef.current || scrollTickRef.current) return
    scrollTickRef.current = true
    requestAnimationFrame(() => {
      scrollTickRef.current = false
      reconcileScroll()
    })
  }

  const activeTabMeta = tabs.find((tab) => tab.id === activeTab) ?? tabs[0]

  return (
    <main className="night-manuscript min-h-dvh text-foreground">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute left-1/2 top-24 h-[560px] w-[560px] -translate-x-1/2 opacity-25">
          <div className="absolute inset-0 rotate-45 border border-gold/45" />
          <div className="absolute inset-14 border border-gold/35" />
          <div className="absolute inset-28 rotate-45 border border-gold/30" />
        </div>
      </div>

      <header className="fixed inset-x-0 top-0 z-20 border-b border-gold/25 bg-night/85 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold">Randomized Dua Reels</p>
              <h1 className="truncate text-xl font-bold text-goldsoft sm:text-2xl">Quranic Duas Library</h1>
              <p className="text-xs text-goldsoft/60">{deck.length ? `${Math.min(currentIndex + 1, deck.length)} of ${deck.length}` : 'No clips'}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={toggleSearch}
                className={`min-h-10 border-gold/40 ${showSearch ? 'bg-gold/15 text-goldsoft hover:bg-gold/20' : 'bg-transparent text-goldsoft hover:bg-gold/10'}`}
                aria-expanded={showSearch}
                aria-label={showSearch ? 'Close search and clear search text' : 'Open search'}
              >
                <Search aria-hidden="true" className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFavoritesOnly((value) => !value)}
                className={`min-h-10 border-gold/40 ${favoritesOnly ? 'bg-gold/15 text-goldsoft hover:bg-gold/20' : 'bg-transparent text-goldsoft hover:bg-gold/10'}`}
                aria-pressed={favoritesOnly}
                aria-label={favoritesOnly ? 'Show all clips' : 'Show saved clips'}
              >
                <Bookmark aria-hidden="true" className={`h-4 w-4 ${favoritesOnly ? 'fill-current' : ''}`} />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={reshuffle}
                className="min-h-10 border-gold/40 bg-transparent text-goldsoft hover:bg-gold/10"
                aria-label="Reshuffle current deck"
              >
                <Shuffle aria-hidden="true" className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {showSearch ? (
            <label className="relative mt-3 block">
              <span className="sr-only">Search the current tab</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/70" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') clearSearch()
                }}
                placeholder="Search title, source, Arabic, context, or tag"
                className="min-h-11 border-gold/35 bg-night/70 pl-9 text-base text-goldsoft placeholder:text-goldsoft/45"
              />
            </label>
          ) : null}

          <nav aria-label="Library tabs" className="mt-3 grid grid-cols-3 gap-2 pb-1 sm:grid-cols-6">
            {tabs.map((tab) => {
              const Icon = tabIcons[tab.id]
              const active = tab.id === activeTab
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setShardError(null)
                    setActiveTab(tab.id)
                  }}
                  aria-pressed={active}
                  className={`flex min-h-11 min-w-0 items-center justify-center gap-2 overflow-hidden rounded-full border px-3 text-xs font-bold transition-colors duration-200 sm:text-sm ${
                    active
                      ? 'border-gold/70 bg-gold/15 text-goldsoft'
                      : 'border-gold/35 bg-night/40 text-goldsoft hover:bg-gold/10'
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <div
        ref={feedRef}
        onScroll={handleScroll}
        className="h-dvh overflow-y-auto pt-[190px] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:pt-[132px]"
        aria-label={`${activeTabMeta.label} feed`}
      >
        {(activeTab === 'duas' || activeTab === 'verses') && duaError ? (
          <section className="flex min-h-[calc(100dvh-190px)] sm:min-h-[calc(100dvh-132px)] snap-start items-center justify-center px-4">
            <div className="max-w-md rounded-[28px] border border-gold/40 bg-night/72 p-8 text-center text-goldsoft backdrop-blur">
              <h2 className="text-2xl font-bold">Could not load the Quran library</h2>
              <p className="mt-3 text-goldsoft/70">{duaError}</p>
            </div>
          </section>
        ) : (activeTab === 'duas' || activeTab === 'verses') && !dataLoaded ? (
          <section className="flex min-h-[calc(100dvh-190px)] sm:min-h-[calc(100dvh-132px)] snap-start items-center justify-center px-4">
            <div className="max-w-md rounded-[28px] border border-gold/40 bg-night/72 p-8 text-center text-goldsoft backdrop-blur">
              <h2 className="text-2xl font-bold">Loading the library…</h2>
              <p className="mt-3 text-goldsoft/70">Preparing the full-Quran set and the treasury clips.</p>
            </div>
          </section>
        ) : shardTabs.includes(activeTab) && shardError ? (
          <section className="flex min-h-[calc(100dvh-190px)] sm:min-h-[calc(100dvh-132px)] snap-start items-center justify-center px-4">
            <div className="max-w-md rounded-[28px] border border-gold/40 bg-night/72 p-8 text-center text-goldsoft backdrop-blur">
              <h2 className="text-2xl font-bold">Could not load this tab</h2>
              <p className="mt-3 text-goldsoft/70">{shardError}</p>
              <Button
                type="button"
                onClick={() => {
                  setShardError(null)
                  setShardRetry((round) => round + 1)
                }}
                className="mt-5 border border-gold/40 bg-gold text-night hover:bg-gold/90"
              >
                Try again
              </Button>
            </div>
          </section>
        ) : shardTabs.includes(activeTab) && shardItems[activeTab] === undefined ? (
          <section className="flex min-h-[calc(100dvh-190px)] sm:min-h-[calc(100dvh-132px)] snap-start items-center justify-center px-4">
            <div className="max-w-md rounded-[28px] border border-gold/40 bg-night/72 p-8 text-center text-goldsoft backdrop-blur">
              <h2 className="text-2xl font-bold">Loading {activeTabMeta.label}…</h2>
              <p className="mt-3 text-goldsoft/70">
                {shardProgress && shardProgress.tab === activeTab
                  ? `Fetching ${shardProgress.loaded} of ${shardProgress.total} files.`
                  : 'Preparing this collection.'}
              </p>
              <p className="mt-2 text-xs text-goldsoft/50">The full set downloads once, then works offline.</p>
            </div>
          </section>
        ) : deck.length ? (
          renderItems.map(({ item, virtual, deckIndex }) => {
            const saved = favorites.includes(item.key)
            const open = openId === item.key
            return (
              <article key={virtual} data-virtual={virtual} className="relative flex min-h-[calc(100dvh-190px)] sm:min-h-[calc(100dvh-132px)] snap-start items-center justify-center overflow-hidden px-4 py-8">
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                  <div className="h-[420px] w-[420px] opacity-20">
                    <div className="absolute inset-0 rotate-45 border border-gold/40" />
                    <div className="absolute inset-10 border border-gold/30" />
                    <div className="absolute inset-20 rotate-45 border border-gold/25" />
                  </div>
                </div>

                <div className="relative w-full max-w-2xl">
                  <div className="mb-3 flex items-center justify-between gap-3 text-xs text-goldsoft/70">
                    <span>{activeTabMeta.label}</span>
                    <span>
                      {deckIndex + 1} of {deck.length}
                    </span>
                  </div>

                  <div className="rounded-[28px] border border-gold/45 bg-night/72 p-5 shadow-[0_0_80px_rgba(214,178,94,0.12)] backdrop-blur sm:p-8">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <Badge className="border border-gold/45 bg-gold/10 text-goldsoft hover:bg-gold/10">{item.seal ?? item.source}</Badge>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.key)}
                        aria-pressed={saved}
                        aria-label={saved ? 'Remove saved item' : 'Save item'}
                        className="rounded-full border border-gold/40 p-2 text-goldsoft transition-colors hover:bg-gold/10"
                      >
                        <Bookmark aria-hidden="true" className={`h-5 w-5 ${saved ? 'fill-gold text-gold' : ''}`} />
                      </button>
                    </div>

                    <h2 className="text-2xl font-bold tracking-tight text-goldsoft sm:text-3xl">{item.title}</h2>
                    <p className="mt-1 text-sm font-semibold text-goldsoft/65">{item.source}</p>

                    {item.original ? (
                      <div lang="ar" dir="rtl" className="mt-5 rounded-2xl border border-gold/35 bg-[#f6efdf] px-5 py-6 text-right font-arabic text-[1.45rem] leading-[2.15] text-[#1c1710] shadow-inner sm:text-2xl">
                        {item.original}
                      </div>
                    ) : item.verses?.length ? (
                      <div lang="ar" dir="rtl" className="mt-5 rounded-2xl border border-gold/35 bg-[#f6efdf] px-5 py-6 text-right font-arabic text-[1.55rem] leading-[2.35] text-[#1c1710] shadow-inner sm:text-3xl">
                        {item.verses.map((verse) => (
                          <span key={verse.n} className="inline">
                            {verse.t}{' '}
                            <span className="text-[0.55em] text-[#6b5b32]">﴾{verse.n}﴿</span>{' '}
                          </span>
                        ))}
                      </div>
                    ) : item.arabic ? (
                      <div lang="ar" dir="rtl" className="mt-5 rounded-2xl border border-gold/35 bg-[#f6efdf] px-5 py-6 text-right font-arabic text-2xl leading-[2.2] text-[#1c1710] shadow-inner sm:text-3xl">
                        {item.arabic}
                      </div>
                    ) : null}

                    {item.excerpt ? (
                      <div className="mt-5 rounded-2xl border border-gold/35 bg-[#f6efdf] px-5 py-6 shadow-inner">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6b5b32]">Excerpt</p>
                        <p className="mt-2 max-w-prose text-lg leading-8 text-[#1c1710]">{item.excerpt}</p>
                      </div>
                    ) : null}

                    {item.translation ? (
                      <div className="mt-4 rounded-2xl border border-gold/30 bg-night/60 p-4">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">Translation</p>
                        <p className="mt-2 max-w-prose text-lg leading-8 text-goldsoft/90">{item.translation}</p>
                      </div>
                    ) : null}

                    <p className="mt-5 max-w-prose text-lg leading-8 text-goldsoft/90">
                      {item.translation || item.excerpt ? <span className="font-bold text-gold">Teaching note: </span> : null}
                      {item.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="border-gold/35 bg-transparent text-goldsoft/75">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setOpenId(open ? null : item.key)}
                        className="min-h-11 border-gold/40 bg-transparent text-goldsoft hover:bg-gold/10"
                        aria-expanded={open}
                      >
                        <Info aria-hidden="true" className="mr-2 h-4 w-4 text-gold" />
                        Context & source
                      </Button>
                      {item.sourceUrl ? (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-11 items-center rounded-md border border-gold/40 px-4 text-sm font-bold text-goldsoft transition-colors hover:bg-gold/10"
                        >
                          Reference
                        </a>
                      ) : null}
                    </div>

                    {open ? (
                      <div className="mt-4 rounded-2xl border border-gold/30 bg-night/60 p-4 text-sm leading-7 text-goldsoft/85 whitespace-pre-line">
                        <p>
                          <span className="font-bold text-gold">Context:</span> {item.context}
                        </p>
                        {item.grade ? (
                          <p className="mt-2">
                            <span className="font-bold text-gold">Grade note:</span> {item.grade}
                          </p>
                        ) : null}
                        <p className="mt-2">
                          <span className="font-bold text-gold">Rights note:</span> {item.license}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToClip(1)}
                    className="mx-auto mt-5 flex items-center gap-2 rounded-full border border-gold/35 px-4 py-2 text-sm font-bold text-goldsoft/80 transition-colors hover:bg-gold/10"
                    aria-label="Go to next clip"
                  >
                    Next clip
                    <ChevronDown aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )
          })
        ) : (
          <section className="flex min-h-[calc(100dvh-190px)] sm:min-h-[calc(100dvh-132px)] snap-start items-center justify-center px-4">
            <div className="max-w-md rounded-[28px] border border-gold/40 bg-night/72 p-8 text-center text-goldsoft backdrop-blur">
              {favoritesOnly ? (
                favorites.length === 0 ? (
                  <>
                    <h2 className="text-2xl font-bold">No saved clips yet</h2>
                    <p className="mt-3 text-goldsoft/70">Tap the bookmark on any clip to save it here.</p>
                    <Button
                      type="button"
                      onClick={() => setFavoritesOnly(false)}
                      className="mt-5 border border-gold/40 bg-gold text-night hover:bg-gold/90"
                    >
                      Show all clips
                    </Button>
                  </>
                ) : query.trim() ? (
                  <>
                    <h2 className="text-2xl font-bold">No saved clips match your search</h2>
                    <p className="mt-3 text-goldsoft/70">Clear the search to see your saved clips again.</p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      <Button
                        type="button"
                        onClick={clearSearch}
                        className="border border-gold/40 bg-gold text-night hover:bg-gold/90"
                      >
                        Clear search
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={showAllClips}
                        className="border-gold/40 bg-transparent text-goldsoft hover:bg-gold/10"
                      >
                        Show all clips
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold">No saved clips in this tab</h2>
                    <p className="mt-3 text-goldsoft/70">Your saved clips from the other tabs are still available.</p>
                    <Button
                      type="button"
                      onClick={() => setFavoritesOnly(false)}
                      className="mt-5 border border-gold/40 bg-gold text-night hover:bg-gold/90"
                    >
                      Show all clips
                    </Button>
                  </>
                )
              ) : query.trim() ? (
                <>
                  <h2 className="text-2xl font-bold">No clips match your search</h2>
                  <p className="mt-3 text-goldsoft/70">Try a different word, or clear the search to return to the full deck.</p>
                  <Button
                    type="button"
                    onClick={clearSearch}
                    className="mt-5 border border-gold/40 bg-gold text-night hover:bg-gold/90"
                  >
                    Clear search
                  </Button>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold">No clips in this tab yet</h2>
                  <p className="mt-3 text-goldsoft/70">Switch to another tab or show the full library.</p>
                  <Button
                    type="button"
                    onClick={showAllClips}
                    className="mt-5 border border-gold/40 bg-gold text-night hover:bg-gold/90"
                  >
                    Show all clips
                  </Button>
                </>
              )}
            </div>
          </section>
        )}
      </div>

      <div className="fixed bottom-6 right-4 z-30 flex flex-col gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => goToClip(-1)}
          className="h-11 w-11 rounded-full border-gold/40 bg-night/85 text-goldsoft backdrop-blur hover:bg-gold/15"
          aria-label="Previous clip"
        >
          <ChevronUp aria-hidden="true" className="h-5 w-5" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => goToClip(1)}
          className="h-11 w-11 rounded-full border-gold/40 bg-night/85 text-goldsoft backdrop-blur hover:bg-gold/15"
          aria-label="Next clip"
        >
          <ChevronDown aria-hidden="true" className="h-5 w-5" />
        </Button>
      </div>
    </main>
  )
}
