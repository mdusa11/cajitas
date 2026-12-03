const PALETA = ['#E2463A', '#F4EDE2', '#D9A93E', '#F3D27A', '#1C5A3E', '#B92F26']
let cv, cx, piezas = [], corriendo = false
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function montarConfeti(canvas) {
  cv = canvas; cx = cv.getContext('2d')
  const ajustar = () => {
    const d = window.devicePixelRatio || 1
    cv.width = innerWidth * d; cv.height = innerHeight * d
    cx.setTransform(d, 0, 0, d, 0, 0)
  }
  ajustar(); addEventListener('resize', ajustar)
  return () => removeEventListener('resize', ajustar)
}
function arrancar() { if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro) } }
export function explotar(x, y, n = 90) {
  if (!cx || reduce()) return
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 10
    piezas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, g: 0.3, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, c: PALETA[k % PALETA.length], f: k % 4 === 0 ? 'c' : k % 7 === 0 ? 's' : 'r', t: 0, vida: 90 + Math.random() * 70 })
  }
  arrancar()
}
export function lluvia(n = 160) {
  if (!cx || reduce()) return
  for (let k = 0; k < n; k++) {
    piezas.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.7, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, g: 0.05, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, w: 7 + Math.random() * 7, h: 4 + Math.random() * 5, c: PALETA[k % PALETA.length], f: k % 5 === 0 ? 'c' : k % 9 === 0 ? 's' : 'r', t: 0, vida: 300 })
  }
  arrancar()
}
function estrella(r) {
  cx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r
    cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  cx.closePath(); cx.fill()
}
function cuadro() {
  cx.clearRect(0, 0, innerWidth, innerHeight)
  piezas = piezas.filter(p => p.t < p.vida && p.y < innerHeight + 40)
  for (const p of piezas) {
    p.t++; p.vx *= 0.985; p.vy += p.g
    p.x += p.vx + Math.sin(p.t / 9) * 0.6; p.y += p.vy; p.r += p.vr
    cx.save()
    cx.globalAlpha = Math.min(1, (p.vida - p.t) / 30)
    cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c
    if (p.f === 'c') { cx.beginPath(); cx.arc(0, 0, p.w / 2.4, 0, 6.28); cx.fill() }
    else if (p.f === 's') estrella(p.w / 1.6)
    else { cx.scale(1, Math.cos(p.t / 6)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h) }
    cx.restore()
  }
  if (piezas.length) requestAnimationFrame(cuadro)
  else { corriendo = false; cx.clearRect(0, 0, innerWidth, innerHeight) }
}

const COLORES_FUEGO = ['#FF4D4D', '#F3D27A', '#4ADE80', '#F4EDE2', '#60A5FA', '#FF8FB1']
export function fuegos(cuantos = 7, cada = 380) {
  if (!cx || reduce()) return
  for (let k = 0; k < cuantos; k++) {
    setTimeout(() => {
      const x = innerWidth * (0.15 + Math.random() * 0.7), y = innerHeight * (0.15 + Math.random() * 0.3)
      const c = COLORES_FUEGO[k % COLORES_FUEGO.length], c2 = COLORES_FUEGO[(k + 2) % COLORES_FUEGO.length]
      for (let j = 0; j < 70; j++) {
        const a = (j / 70) * Math.PI * 2, v = 3 + Math.random() * 3.5
        piezas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.06, r: 0, vr: 0, w: 3.5, h: 3.5, c: j % 3 ? c : c2, f: 'c', t: 0, vida: 70 + Math.random() * 30 })
      }
      arrancar()
    }, k * cada)
  }
}
