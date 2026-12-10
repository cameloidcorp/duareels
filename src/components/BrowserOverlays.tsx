import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dua, SurahInfo } from '@/types'
import { duaRef } from '@/lib/data'
import { SealChip } from './SealChip'

interface ShellProps {
  title: string
  onClose: () => void
  children: React.ReactNode
}

function OverlayShell({ title, onClose, children }: ShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay-in fixed inset-0 z-50 flex flex-col bg-[rgb(8_8_7)]" role="dialog" aria-modal="true" aria-label={title}>
      <header className="flex items-center justify-between border-b border-hairline px-5 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <h2 className="font-display text-2xl font-light tracking-[0.01em] text-ink-80">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-hairline text-ink-60 transition-colors hover:border-[rgb(var(--gold))] hover:text-gold active:scale-95"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
            <path d="M2 2l10 10M12 2 2 12" />
          </svg>
        </button>
      </header>
      {children}
    </div>
  )
}

/* ---------------- Surah browser ---------------- */

export function SurahBrowser({ surahs, onJump, onClose }: { surahs: SurahInfo[]; onJump: (duaId: number) => void; onClose: () => void }) {
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return surahs
    return surahs.filter(
      (s) => s.en.toLowerCase().includes(needle) || s.tr.toLowerCase().includes(needle) || s.ar.includes(q.trim()) || String(s.s) === needle,
    )
  }, [q, surahs])

  return (
    <OverlayShell title="Surahs" onClose={onClose}>
      <div className="border-b border-hairline px-5 py-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter by name or number…"
          aria-label="Filter surahs"
          className="w-full bg-transparent text-[15px] text-ink-80 placeholder:text-ink-45 focus:outline-none"
        />
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-safe">
        {list.map((s) => (
          <button
            key={s.s}
            type="button"
            onClick={() => onJump(s.first)}
            className="flex w-full cursor-pointer items-center gap-4 border-b border-hairline px-5 py-4 text-left transition-colors hover:bg-white/[0.03] active:bg-white/[0.06]"
          >
            <span className="flex h-10 w-10 shrink-0 rotate-45 items-center justify-center border border-hairline">
              <span className="-rotate-45 text-[13px] font-semibold text-gold">{s.s}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium text-ink-80">{s.en}</span>
              <span className="block text-[12px] text-ink-45">
                {s.tr} · {s.rev === 'makkah' ? 'Makki' : 'Madani'} · {s.count} dua{s.count === 1 ? '' : 's'}
              </span>
            </span>
            <span className="font-arabic-ui shrink-0 text-xl text-ink-60" dir="rtl" lang="ar">{s.ar}</span>
          </button>
        ))}
        {list.length === 0 && <p className="px-5 py-10 text-center text-sm text-ink-45">No surah matches “{q}”.</p>}
      </div>
    </OverlayShell>
  )
}

/* ---------------- Search ---------------- */

export function SearchOverlay({ duas, onJump, onClose }: { duas: Dua[]; onJump: (duaId: number) => void; onClose: () => void }) {
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => inputRef.current?.focus(), [])

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (needle.length < 2) return []
    return duas
      .filter(
        (d) =>
          d.title.toLowerCase().includes(needle) ||
          d.translation.toLowerCase().includes(needle) ||
          d.surahEn.toLowerCase().includes(needle) ||
          duaRef(d).replace('–', '-').includes(needle),
      )
      .slice(0, 60)
  }, [q, duas])

  return (
    <OverlayShell title="Search" onClose={onClose}>
      <div className="border-b border-hairline px-5 py-3">
        <input
          ref={inputRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search titles, translations, references…"
          aria-label="Search supplications"
          className="w-full bg-transparent text-[15px] text-ink-80 placeholder:text-ink-45 focus:outline-none"
        />
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-safe">
        {q.trim().length < 2 && (
          <p className="px-5 py-10 text-center text-sm text-ink-45">Type at least two letters to search all {duas.length} supplications.</p>
        )}
        {q.trim().length >= 2 && results.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-ink-45">Nothing found for “{q}”.</p>
        )}
        {results.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onJump(d.id)}
            className="block w-full cursor-pointer border-b border-hairline px-5 py-4 text-left transition-colors hover:bg-white/[0.03] active:bg-white/[0.06]"
          >
            <span className="mb-1 flex items-center justify-between gap-3">
              <span className="truncate text-[15px] font-medium text-ink-80">{d.title}</span>
              <span className="shrink-0 text-[12px] font-semibold tracking-wider text-gold">{duaRef(d)}</span>
            </span>
            <span className="mb-1.5 block truncate text-[13px] italic text-ink-45">“{d.translation}”</span>
            <SealChip seal={d.seal} />
          </button>
        ))}
      </div>
    </OverlayShell>
  )
}

/* ---------------- Favourites ---------------- */

export function FavoritesOverlay({
  saved, onJump, onToggle, onClose,
}: {
  saved: Dua[]
  onJump: (duaId: number) => void
  onToggle: (id: number) => void
  onClose: () => void
}) {
  return (
    <OverlayShell title="Saved Duas" onClose={onClose}>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-safe">
        {saved.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgb(var(--gold))" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4Z" />
            </svg>
            <p className="text-[15px] text-ink-60">Nothing saved yet.</p>
            <p className="text-[13px] leading-relaxed text-ink-45">
              Tap the heart on any dua while scrolling and it will wait for you here.
            </p>
          </div>
        )}
        {saved.map((d) => (
          <div key={d.id} className="flex items-stretch border-b border-hairline">
            <button
              type="button"
              onClick={() => onJump(d.id)}
              className="block min-w-0 flex-1 cursor-pointer px-5 py-4 text-left transition-colors hover:bg-white/[0.03] active:bg-white/[0.06]"
            >
              <span className="mb-1 flex items-center justify-between gap-3">
                <span className="truncate text-[15px] font-medium text-ink-80">{d.title}</span>
                <span className="shrink-0 text-[12px] font-semibold tracking-wider text-gold">{duaRef(d)}</span>
              </span>
              <span className="block truncate text-[13px] italic text-ink-45">“{d.translation}”</span>
            </button>
            <button
              type="button"
              onClick={() => onToggle(d.id)}
              aria-label={`Remove ${d.title} from favourites`}
              className="flex w-14 shrink-0 cursor-pointer items-center justify-center text-ink-45 transition-colors hover:text-gold active:scale-95"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="rgb(var(--gold))" stroke="rgb(var(--gold))" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4Z" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </OverlayShell>
  )
}
