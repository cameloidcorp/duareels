import type { Seal } from '@/types'

const SEAL_STYLES: Record<Seal, { label: string; color: string }> = {
  'Recommended Supplication': { label: 'Recommended', color: 'rgb(var(--seal-green))' },
  'Command & Teaching': { label: 'Command & Teaching', color: 'rgb(var(--seal-blue))' },
  'Historical Report': { label: 'Historical Report', color: 'rgb(var(--seal-gold))' },
  'Condemned · Deficient': { label: 'Condemned · Deficient', color: 'rgb(var(--seal-red))' },
}

export function SealChip({ seal }: { seal: Seal }) {
  const s = SEAL_STYLES[seal] ?? SEAL_STYLES['Historical Report']
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
      style={{ color: s.color }}
    >
      <span className="inline-block h-1.5 w-1.5 rotate-45" style={{ backgroundColor: s.color }} />
      {s.label}
    </span>
  )
}
