import { useEffect } from 'react'
import type { Dua } from '@/types'
import { duaRef } from '@/lib/data'
import { SealChip } from './SealChip'

interface Props {
  dua: Dua
  onClose: () => void
}

/** Bottom sheet with the full Context & Background passage. */
export function ContextSheet({ dua, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Context for ${dua.title}`}>
      <button
        type="button"
        aria-label="Close context"
        onClick={onClose}
        className="overlay-in absolute inset-0 h-full w-full cursor-pointer bg-black/70 backdrop-blur-[2px]"
      />
      <div className="sheet-in absolute inset-x-0 bottom-0 mx-auto flex max-h-[82dvh] w-full max-w-2xl flex-col rounded-t-2xl border border-b-0 border-hairline bg-[rgb(14_14_12)]">
        <div className="flex items-center justify-between px-6 pb-3 pt-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-45">
              {dua.surahEn} · <span className="text-gold">{duaRef(dua)}</span>
            </p>
            <h3 className="font-display mt-1 text-xl font-light text-ink-80">{dua.title}</h3>
          </div>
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
        </div>
        <div className="px-6 pb-2">
          <SealChip seal={dua.seal} />
        </div>
        <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 pb-safe">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Translation</p>
            <p className="font-display text-[16px] font-light italic leading-[1.7] text-ink-80">“{dua.translation}”</p>
          </div>
          {dua.speaker && (
            <Section label="Speaker" text={dua.speaker} />
          )}
          {dua.concerns && (
            <Section label="Concerns" text={dua.concerns} />
          )}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Context & Background</p>
            <p className="text-[15px] leading-[1.75] text-ink-80">{dua.context}</p>
          </div>
          <p className="border-t border-hairline pt-4 font-arabic-ui text-base text-ink-45" dir="rtl" lang="ar">
            سورة {dua.surahAr} · {dua.surahTr}
          </p>
        </div>
      </div>
    </div>
  )
}

function Section({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">{label}</p>
      <p className="text-[15px] leading-[1.7] text-ink-80">{text}</p>
    </div>
  )
}
