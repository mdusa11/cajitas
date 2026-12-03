import { useEffect, useRef } from 'react'

export default function Snow() {
  const ref = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cv = ref.current, cx = cv.getContext('2d')
    let copos = [], raf, mx = 0
    const ajustar = () => {
      const d = devicePixelRatio || 1
      cv.width = innerWidth * d; cv.height = innerHeight * d
      cx.setTransform(d, 0, 0, d, 0, 0)
      copos = Array.from({ length: Math.round(innerWidth / 12) }, () => ({
        x: Math.random() * innerWidth, y: Math.random() * innerHeight,
        r: 0.5 + Math.random() * 2.4, v: 0.2 + Math.random() * 0.8, o: Math.random() * 6.28,
      }))
    }
    const mover = e => { mx = (e.clientX / innerWidth - 0.5) * 0.8 }
    const paso = () => {
      cx.clearRect(0, 0, innerWidth, innerHeight)
      for (const c of copos) {
        c.y += c.v; c.o += 0.01; c.x += Math.sin(c.o) * 0.35 + mx * c.r * 0.3
        if (c.y > innerHeight + 4) { c.y = -4; c.x = Math.random() * innerWidth }
        if (c.x > innerWidth + 4) c.x = -4
        if (c.x < -4) c.x = innerWidth + 4
        cx.globalAlpha = 0.2 + c.r / 5
        cx.fillStyle = '#F4EDE2'
        cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, 6.28); cx.fill()
      }
      raf = requestAnimationFrame(paso)
    }
    ajustar(); paso()
    addEventListener('resize', ajustar); addEventListener('pointermove', mover)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', ajustar); removeEventListener('pointermove', mover) }
  }, [])
  return <canvas ref={ref} className="nieve" aria-hidden="true" />
}
