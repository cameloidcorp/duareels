import type { Dua } from '@/types'
import type { ReciterState } from '@/hooks/useReciter'

interface Props {
  dua: Dua
  reciter: ReciterState
  isFavorite: boolean
  onPlay: () => void
  onToggleFavorite: () => void
  onOpenContext: () => void
}

const R = 21
const CIRC = 2 * Math.PI * R

/**
 * Reels-style right-hand action rail: recite, favourite, read context.
 */
export function ActionRail({ dua, reciter, isFavorite, onPlay, onToggleFavorite, onOpenContext }: Props) {
  const mine = reciter.duaId === dua.id
  const playing = mine && (reciter.status === 'playing' || reciter.status === 'loading')
  const errored = mine && reciter.status === 'error'

  return (
    <div className="absolute bottom-[max(6.5rem,env(safe-area-inset-bottom))] right-3 z-20 flex flex-col items-center gap-5 md:right-6">
      {/* recite */}
      <button
        type="button"
        onClick={onPlay}
        aria-label={playing ? 'Pause recitation' : 'Play recitation'}
        aria-pressed={playing}
        className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-hairline bg-black/40 backdrop-blur-sm transition-colors duration-200 hover:border-[rgb(var(--gold))] active:scale-95"
      >
        <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="24" cy="24" r={R} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="1.5" />
          <circle
            cx="24" cy="24" r={R} fill="none"
            stroke="rgb(var(--gold))" strokeWidth="1.5" strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={mine && reciter.status !== 'idle' ? CIRC * (1 - (reciter.verseIdx + reciter.progress) / dua.verses.length) : CIRC}
            className="ring-progress"
          />
        </svg>
        {playing ? (
          <svg width="18" height="18" viewBox="0 0 18 18" fill="rgb(var(--gold))" aria-hidden>
            <rect x="3" y="2" width="4" height="14" rx="1" />
            <rect x="11" y="2" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 18 18" fill={errored ? 'rgb(var(--seal-red))' : 'rgb(var(--ink))'} aria-hidden
               className="transition-colors group-hover:fill-[rgb(var(--gold))]">
            <path d="M4 2.5v13c0 .9.98 1.45 1.75.97l10-6.5a1.13 1.13 0 0 0 0-1.94l-10-6.5A1.13 1.13 0 0 0 4 2.5Z" />
          </svg>
        )}
        {errored && <span className="sr-only">Recitation unavailable — check connection</span>}
      </button>
      <span className="-mt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-45">
        {playing ? 'Reciting' : 'Recite'}
      </span>

      {/* favourite */}
      <button
        type="button"
        onClick={onToggleFavorite}
        aria-label={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
        aria-pressed={isFavorite}
        className="group flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-hairline bg-black/40 backdrop-blur-sm transition-colors duration-200 hover:border-[rgb(var(--gold))] active:scale-95"
      >
        <svg
          width="20" height="20" viewBox="0 0 24 24" aria-hidden
          fill={isFavorite ? 'rgb(var(--gold))' : 'none'}
          stroke={isFavorite ? 'rgb(var(--gold))' : 'rgb(var(--ink))'}
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
          className={isFavorite ? 'heart-pop' : 'transition-colors group-hover:stroke-[rgb(var(--gold))]'}
        >
          <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4Z" />
        </svg>
      </button>
      <span className="-mt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-45">Save</span>

      {/* context */}
      <button
        type="button"
        onClick={onOpenContext}
        aria-label="Read context and background"
        className="group flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-hairline bg-black/40 backdrop-blur-sm transition-colors duration-200 hover:border-[rgb(var(--gold))] active:scale-95"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgb(var(--ink))" strokeWidth="1.6"
             strokeLinecap="round" strokeLinejoin="round" aria-hidden
             className="transition-colors group-hover:stroke-[rgb(var(--gold))]">
          <path d="M2 4.5A2.5 2.5 0 0 1 4.5 2H20v17.5H4.5A2.5 2.5 0 0 0 2 22Z" />
          <path d="M2 19.5A2.5 2.5 0 0 1 4.5 17H20" />
          <path d="M7 7h9M7 10.5h6" />
        </svg>
      </button>
      <span className="-mt-3 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-45">Context</span>
    </div>
  )
}
