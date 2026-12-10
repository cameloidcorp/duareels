import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Dua } from '@/types'
import type { ReciterState } from '@/hooks/useReciter'
import { DuaCard } from './DuaCard'
import { ActionRail } from './ActionRail'

interface Props {
  /** duas in shuffled feed order */
  duas: Dua[]
  reciter: ReciterState
  isFavorite: (id: number) => boolean
  onPlay: (dua: Dua) => void
  onToggleFavorite: (id: number) => void
  onOpenContext: (dua: Dua) => void
  /** externally requested jump target (canonical dua id) */
  jumpTo: number | null
  onJumped: () => void
  onActiveChange: (dua: Dua, feedIndex: number) => void
}

export function Feed({
  duas, reciter, isFavorite, onPlay, onToggleFavorite, onOpenContext,
  jumpTo, onJumped, onActiveChange,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)

  // canonical dua id -> position in the shuffled deck
  const indexOfId = useMemo(() => new Map(duas.map((d, i) => [d.id, i])), [duas])

  const scrollToIdx = useCallback((idx: number, smooth = true) => {
    const el = containerRef.current?.querySelector(`[data-feed-idx="${idx}"]`)
    // 'instant' beats the container's CSS scroll-behavior:smooth — long
    // distance jumps must not glide through hundreds of cards
    if (el) el.scrollIntoView({ behavior: smooth ? 'smooth' : ('instant' as ScrollBehavior), block: 'start' })
  }, [])

  // external jumps (surah browser / favourites / search) arrive as dua ids
  useEffect(() => {
    if (jumpTo != null) {
      const idx = indexOfId.get(jumpTo)
      if (idx != null) scrollToIdx(idx, false)
      onJumped()
    }
  }, [jumpTo, indexOfId, scrollToIdx, onJumped])

  // observe which card holds the viewport
  useEffect(() => {
    const root = containerRef.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            const idx = Number((e.target as HTMLElement).dataset.feedIdx)
            setActiveIdx(idx)
            const dua = duas[idx]
            if (dua) onActiveChange(dua, idx)
          }
        }
      },
      { root, threshold: [0.6] },
    )
    root.querySelectorAll('[data-feed-idx]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [duas, onActiveChange])

  // keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault()
        scrollToIdx(Math.min(duas.length - 1, activeIdx + 1))
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault()
        scrollToIdx(Math.max(0, activeIdx - 1))
      } else if (e.key === ' ') {
        e.preventDefault()
        const dua = duas[activeIdx]
        if (dua) onPlay(dua)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIdx, duas, onPlay, scrollToIdx])

  return (
    <div className="relative h-dvh">
      <div ref={containerRef} className="feed-scroll no-scrollbar h-dvh overflow-y-scroll">
        {duas.map((dua, idx) => (
          <div key={dua.id} className="relative" data-feed-idx={idx}>
            <DuaCard dua={dua} active={idx === activeIdx} reciter={reciter} />
            <ActionRail
              dua={dua}
              reciter={reciter}
              isFavorite={isFavorite(dua.id)}
              onPlay={() => onPlay(dua)}
              onToggleFavorite={() => onToggleFavorite(dua.id)}
              onOpenContext={() => onOpenContext(dua)}
            />
          </div>
        ))}
      </div>

      {/* desktop prev / next */}
      <div className="absolute bottom-8 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-3 md:flex">
        <NavArrow dir="up" disabled={activeIdx <= 0} onClick={() => scrollToIdx(activeIdx - 1)} />
        <span className="min-w-16 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-ink-45">
          {activeIdx + 1} / {duas.length}
        </span>
        <NavArrow dir="down" disabled={activeIdx >= duas.length - 1} onClick={() => scrollToIdx(activeIdx + 1)} />
      </div>
    </div>
  )
}

function NavArrow({ dir, disabled, onClick }: { dir: 'up' | 'down'; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 'up' ? 'Previous dua' : 'Next dua'}
      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-hairline bg-black/40 text-ink-80 backdrop-blur-sm transition-colors duration-200 hover:border-[rgb(var(--gold))] hover:text-gold active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"
           strokeLinecap="round" strokeLinejoin="round" aria-hidden
           className={dir === 'up' ? 'rotate-180' : ''}>
        <path d="M3 6l5 5 5-5" />
      </svg>
    </button>
  )
}
