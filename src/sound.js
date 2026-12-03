let ctx = null
let activo = true
export const setSonido = v => { activo = v }

function audio() {
  if (!activo) return null
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
  } catch (e) { return null }
  return ctx
}
function tono(f, t0, dur, tipo = 'sine', vol = 0.18) {
  const c = audio(); if (!c) return
  const o = c.createOscillator(), g = c.createGain()
  o.type = tipo; o.frequency.value = f
  g.gain.setValueAtTime(0, c.currentTime + t0)
  g.gain.linearRampToValueAtTime(vol, c.currentTime + t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05)
}
function golpe(t0) {
  const c = audio(); if (!c) return
  const o = c.createOscillator(), g = c.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(180, c.currentTime + t0)
  o.frequency.exponentialRampToValueAtTime(60, c.currentTime + t0 + 0.12)
  g.gain.setValueAtTime(0.5, c.currentTime + t0)
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + t0 + 0.16)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + 0.2)
}
export const sonidos = {
  toc: () => { golpe(0); golpe(0.18); golpe(0.62); golpe(0.8) },
  puerta: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, i * 0.09, 1, 'sine', 0.11)),
  sacude: () => { for (let i = 0; i < 7; i++) tono(900 + Math.random() * 500, i * 0.11, 0.07, 'square', 0.03) },
  pop: () => { tono(320, 0, 0.12, 'sine', 0.25); tono(640, 0.03, 0.2, 'triangle', 0.08) },
  abre: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tono(f, i * 0.07, 1.2, 'triangle', 0.09)),
  tic: () => tono(1400 + Math.random() * 300, 0, 0.05, 'square', 0.025),
  ta: () => { [523, 659, 784].forEach(f => tono(f, 0, 1.5, 'triangle', 0.08)); tono(1047, 0.12, 1.7, 'sine', 0.12); tono(1568, 0.3, 1.4, 'sine', 0.05) },
  no: () => { tono(330, 0, 0.14, 'sine', 0.12); tono(262, 0.14, 0.2, 'sine', 0.12) },
  hover: () => tono(1800 + Math.random() * 400, 0, 0.06, 'sine', 0.025),
}
