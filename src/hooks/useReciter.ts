import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dua } from '@/types'
import { fallbackAudioUrl } from '@/lib/data'

export type ReciterStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error'

export interface ReciterState {
  status: ReciterStatus
  /** dua currently loaded in the player */
  duaId: number | null
  /** index of the verse currently loaded */
  verseIdx: number
  /** 0..1 progress within the current verse */
  progress: number
}

/**
 * Chained per-verse recitation engine.
 * Plays each verse of a dua in sequence from the primary CDN,
 * falling back to a mirror CDN once per verse on network error.
 */
export function useReciter() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const duaRef = useRef<Dua | null>(null)
  const fallbackTried = useRef(false)
  const [state, setState] = useState<ReciterState>({
    status: 'idle',
    duaId: null,
    verseIdx: 0,
    progress: 0,
  })

  const getAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const a = new Audio()
      a.preload = 'auto'
      audioRef.current = a
    }
    return audioRef.current
  }, [])

  const loadVerse = useCallback(
    (dua: Dua, idx: number, autoplay: boolean) => {
      const a = getAudio()
      const verse = dua.verses[idx]
      if (!verse) return
      fallbackTried.current = false
      setState({ status: autoplay ? 'loading' : 'paused', duaId: dua.id, verseIdx: idx, progress: 0 })
      a.src = verse.au
      if (autoplay) {
        a.play().catch(() => setState((s) => ({ ...s, status: 'error' })))
      }
      // prefetch next verse for gapless chaining
      const next = dua.verses[idx + 1]
      if (next) {
        const pre = new Audio()
        pre.preload = 'auto'
        pre.src = next.au
      }
    },
    [getAudio],
  )

  const play = useCallback(
    (dua: Dua, startIdx = 0) => {
      duaRef.current = dua
      loadVerse(dua, startIdx, true)
    },
    [loadVerse],
  )

  const toggle = useCallback(() => {
    const a = audioRef.current
    if (!a || state.duaId == null) return
    if (state.status === 'playing' || state.status === 'loading') {
      a.pause()
      setState((s) => ({ ...s, status: 'paused' }))
    } else if (state.status === 'paused' || state.status === 'error') {
      setState((s) => ({ ...s, status: 'loading' }))
      a.play().catch(() => setState((s) => ({ ...s, status: 'error' })))
    }
  }, [state])

  const stop = useCallback(() => {
    const a = audioRef.current
    if (a) {
      a.pause()
      a.removeAttribute('src')
      a.load()
    }
    duaRef.current = null
    setState({ status: 'idle', duaId: null, verseIdx: 0, progress: 0 })
  }, [])

  // wire element events once
  useEffect(() => {
    const a = getAudio()

    const onPlaying = () => setState((s) => ({ ...s, status: 'playing' }))
    const onTime = () => {
      if (a.duration && Number.isFinite(a.duration)) {
        setState((s) => ({ ...s, progress: Math.min(1, a.currentTime / a.duration) }))
      }
    }
    const onEnded = () => {
      const dua = duaRef.current
      setState((s) => {
        if (!dua) return s
        const next = s.verseIdx + 1
        if (next < dua.verses.length) {
          // chain to next verse
          setTimeout(() => loadVerse(dua, next, true), 0)
          return { ...s, verseIdx: next, progress: 0, status: 'loading' }
        }
        return { status: 'idle', duaId: null, verseIdx: 0, progress: 0 }
      })
    }
    const onError = () => {
      const dua = duaRef.current
      setState((s) => {
        if (!dua || s.duaId == null) return s
        if (!fallbackTried.current) {
          fallbackTried.current = true
          const verse = dua.verses[s.verseIdx]
          if (verse) {
            a.src = fallbackAudioUrl(dua.s, verse.n)
            a.play().catch(() => setState((x) => ({ ...x, status: 'error' })))
            return s
          }
        }
        return { ...s, status: 'error' }
      })
    }

    a.addEventListener('playing', onPlaying)
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('ended', onEnded)
    a.addEventListener('error', onError)
    return () => {
      a.removeEventListener('playing', onPlaying)
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('ended', onEnded)
      a.removeEventListener('error', onError)
    }
  }, [getAudio, loadVerse])

  return { state, play, toggle, stop }
}
