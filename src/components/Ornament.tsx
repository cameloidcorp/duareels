/**
 * Ambient background: two slowly counter-rotating eight-pointed star (khatam)
 * rings rendered at very low opacity behind the card content.
 */
export function Ornament({ seed = 0 }: { seed?: number }) {
  const star = (r: number, rot: number) => {
    const pts: string[] = []
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + rot
      pts.push(`${100 + r * Math.cos(a)},${100 + r * Math.sin(a)}`)
    }
    return pts.join(' ')
  }
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 200 200"
        className="ornament-drift absolute left-1/2 top-1/2 h-[150vmin] w-[150vmin] -translate-x-1/2 -translate-y-1/2 opacity-[0.05]"
        style={{ animationDelay: `${-(seed % 40)}s` }}
      >
        <g fill="none" stroke="rgb(201 180 109)" strokeWidth="0.35">
          <polygon points={star(92, 0)} />
          <polygon points={star(92, Math.PI / 8)} />
          <polygon points={star(66, 0)} />
          <polygon points={star(66, Math.PI / 8)} />
          <circle cx="100" cy="100" r="46" />
          <circle cx="100" cy="100" r="98" strokeDasharray="1 3" />
        </g>
      </svg>
      <svg
        viewBox="0 0 200 200"
        className="ornament-drift-rev absolute left-1/2 top-1/2 h-[96vmin] w-[96vmin] -translate-x-1/2 -translate-y-1/2 opacity-[0.04]"
        style={{ animationDelay: `${-(seed % 60)}s` }}
      >
        <g fill="none" stroke="rgb(201 180 109)" strokeWidth="0.4">
          <polygon points={star(80, Math.PI / 16)} />
          <polygon points={star(80, Math.PI / 16 + Math.PI / 8)} />
        </g>
      </svg>
      {/* vignette so text always sits on calm ground */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(8_8_7/0.85)_100%)]" />
    </div>
  )
}
