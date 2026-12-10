import type { Dua } from '@/types'
import { duaRef } from '@/lib/data'
import { SealChip } from './SealChip'
import { Ornament } from './Ornament'
import type { ReciterState } from '@/hooks/useReciter'

interface Props {
  dua: Dua
  active: boolean
  reciter: ReciterState
}

/**
 * One full-viewport "clip" of the feed: the dua itself.
 * Content rises in with a staggered entrance whenever the card snaps into view.
 */
export function DuaCard({ dua, active, reciter }: Props) {
  const isPlayingThis = reciter.duaId === dua.id && (reciter.status === 'playing' || reciter.status === 'loading')
  const liveVerseN = isPlayingThis ? dua.verses[reciter.verseIdx]?.n : null

  // density tiers keep every passage legible on one screen
  const arabicLen = dua.verses.reduce((n, v) => n + v.t.length, 0)
  const dense = arabicLen > 520
  const compact = !dense && arabicLen > 240

  const arabicClass = dense
    ? 'manuscript-scroll max-h-[30dvh] overflow-y-auto rounded-lg border border-hairline bg-black/25 px-5 py-4 text-[clamp(1.15rem,4.6vw,1.5rem)] leading-[1.95]'
    : compact
      ? 'text-[clamp(1.4rem,5.4vw,2rem)] leading-[2]'
      : 'text-[clamp(1.7rem,6.4vw,2.5rem)] leading-[2.05]'

  return (
    <article
      className="feed-item relative flex h-dvh w-full flex-col overflow-hidden"
      data-dua-id={dua.id}
      aria-label={`${dua.title}, Qur'an ${duaRef(dua)}`}
    >
      <Ornament seed={dua.id} />

      <div
        className={`card-stage relative z-10 mx-auto flex h-full w-full max-w-2xl flex-col justify-center gap-4 pb-32 pl-7 pr-16 pt-20 md:gap-5 md:pl-10 md:pr-24 ${
          active ? 'is-active' : ''
        }`}
      >
        {/* eyebrow: surah + reference */}
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-ink-45">
            {dua.surahEn} · <span className="text-gold">{duaRef(dua)}</span>
          </p>
          <p className="font-arabic-ui text-lg leading-none text-ink-60" dir="rtl" lang="ar">
            {dua.surahAr}
          </p>
        </div>

        {/* title + seal */}
        <div className="space-y-2.5">
          <h2 className="font-display text-[clamp(1.45rem,4.6vw,2.1rem)] font-light leading-[1.15] tracking-[-0.01em] text-ink-80">
            {dua.title}
          </h2>
          <SealChip seal={dua.seal} />
        </div>

        {/* Arabic passage */}
        <div
          dir="rtl"
          lang="ar"
          className={`font-quran text-right text-ink-80 ${arabicClass}`}
        >
          {dua.verses.map((v) => (
            <span
              key={v.n}
              className={
                liveVerseN == null ? '' : v.n === liveVerseN ? 'verse-live' : 'verse-dim'
              }
            >
              {v.t}
              <span className="mx-1 inline-flex h-[1.15em] w-[1.15em] translate-y-[0.18em] items-center justify-center rounded-full border border-current align-middle font-arabic-ui text-[0.42em] leading-none opacity-70">
                {toArabicNumeral(v.n)}
              </span>{' '}
            </span>
          ))}
        </div>

        {/* translation */}
        <p
          className={`font-display font-light italic text-ink-80 ${
            dense
              ? 'line-clamp-4 text-[clamp(0.9rem,2.6vw,1rem)] leading-[1.6]'
              : 'text-[clamp(0.98rem,2.9vw,1.12rem)] leading-[1.65]'
          }`}
        >
          “{dua.translation}”
        </p>

        {/* speaker */}
        {dua.speaker && !dense && (
          <p className="text-[13px] leading-relaxed text-ink-45">
            <span className="font-semibold uppercase tracking-[0.16em] text-ink-60">Speaker · </span>
            {dua.speaker}
          </p>
        )}

        {/* progress hairline while reciting */}
        <div className="h-px w-full bg-white/10">
          <div
            className="h-px bg-gold transition-[width] duration-300"
            style={{
              width:
                reciter.duaId === dua.id && reciter.status !== 'idle'
                  ? `${((reciter.verseIdx + reciter.progress) / dua.verses.length) * 100}%`
                  : '0%',
            }}
          />
        </div>
      </div>
    </article>
  )
}

function toArabicNumeral(n: number): string {
  const digits = '٠١٢٣٤٥٦٧٨٩'
  return String(n)
    .split('')
    .map((c) => digits[Number(c)] ?? c)
    .join('')
}
