const COLS = ['#FF4D4D', '#F3D27A', '#4ADE80', '#60A5FA', '#FF8FB1']

export default function Luces({ n = 20, alto = 34, className = '' }) {
  const S = Math.max(1, Math.round(n / 3))
  const y = x => 4 + (alto - 16) * Math.pow(Math.sin((Math.PI * x * S) / 100), 2)
  let d = `M0 ${y(0)}`
  for (let x = 0.5; x <= 100; x += 0.5) d += ` L${x} ${y(x).toFixed(2)}`
  return (
    <div className={`luces ${className}`} style={{ height: alto }} aria-hidden="true">
      <svg viewBox={`0 0 100 ${alto}`} preserveAspectRatio="none"><path d={d} /></svg>
      {Array.from({ length: n }, (_, k) => {
        const x = ((k + 0.5) / n) * 100
        return <span key={k} className="foco" style={{ left: `${x}%`, top: y(x), '--c': COLS[k % COLS.length], animationDelay: `${(k % 3) * 0.45 + (k % 2) * 0.2}s` }} />
      })}
    </div>
  )
}
