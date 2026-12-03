import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CONFIG } from './config.js'
import { N, cargar, guardar, hoy, fechaCorta, faltante, revolver } from './store.js'
import { sonidos, setSonido } from './sound.js'
import { montarConfeti, explotar, lluvia } from './fx.js'
import Intro from './components/Intro.jsx'
import Gift from './components/Gift.jsx'
import Reveal from './components/Reveal.jsx'
import Snow from './components/Snow.jsx'

const FORMAS = ['', '', 'w2', '', 'h2', 'w2 h2', '', 'w2', '', '', 'h2', '', 'w2 h2', '', 'w2', '', '', '', 'w2', '', '', '', '', '']
const COLORES = ['c-rojo', 'c-crema', 'c-vino', 'c-crema', 'c-rojo', 'c-oro', 'c-pino', 'c-rojo', 'c-vino', 'c-rojo', 'c-crema', 'c-rojo', 'c-rojo', 'c-crema', 'c-vino', 'c-pino', 'c-rojo', 'c-crema', 'c-crema', 'c-rojo', 'c-vino', 'c-crema', 'c-pino', 'c-rojo']
const PATRONES = ['p-puntos', '', 'p-rayas', '', 'p-estrellas', 'p-puntos', 'p-puntos', '', '', 'p-rayas', 'p-puntos', '', 'p-estrellas', 'p-rayas', '', '', 'p-puntos', '', 'p-estrellas', 'p-rayas', '', 'p-puntos', '', 'p-rayas']
const TAGS = { 5: 'La dorada', 12: 'Grandota' }
const espera = ms => new Promise(r => setTimeout(r, ms))

const ICON_ON = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>
const ICON_OFF = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m16 9 6 6M22 9l-6 6" /></svg>

const ESTRELLAS = Array.from({ length: 14 }, (_, k) => ({ x: (k * 37) % 100, y: (k * 53) % 100, s: 6 + (k % 4) * 3, d: (k % 5) * 0.7 }))

export default function App() {
  const [estado, setEstado] = useState(cargar)
  const [dentro, setDentro] = useState(false)
  const [revela, setRevela] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [, setTic] = useState(0)
  const [reinicio, setReinicio] = useState(() => location.hash === '#reiniciar')
  const refs = useRef([])
  const ocupado = useRef(false)
  const confeti = useRef(null)

  useEffect(() => { guardar(estado); setSonido(estado.sonido) }, [estado])
  useEffect(() => montarConfeti(confeti.current), [])
  useEffect(() => { const id = setInterval(() => setTic(t => t + 1), 1000); return () => clearInterval(id) }, [])
  useEffect(() => { if (!aviso) return; const id = setTimeout(() => setAviso(null), 4200); return () => clearTimeout(id) }, [aviso])
  useEffect(() => {
    const h = () => setReinicio(location.hash === '#reiniciar')
    addEventListener('hashchange', h); return () => removeEventListener('hashchange', h)
  }, [])

  const abiertas = Object.keys(estado.abiertas).length
  const puedeAbrir = !CONFIG.unaPorDia || !Object.values(estado.abiertas).includes(hoy())
  const todas = abiertas === N

  async function tocar(i) {
    if (ocupado.current) return
    const g = refs.current[i]
    if (estado.abiertas[i]) {
      const n = estado.orden[i]
      setRevela({ numero: n, ruleta: false, fecha: fechaCorta(estado.abiertas[i]), nota: CONFIG.mensajes[n] })
      return
    }
    if (!puedeAbrir) { g.no(); setAviso({ t: 'Hoy ya abriste tu cajita', s: 'siguiente' }); return }
    ocupado.current = true
    await g.abrir()
    const r = g.rect()
    explotar(r.left + r.width / 2, r.top + r.height / 3, 110)
    sonidos.abre()
    const nuevo = { ...estado, abiertas: { ...estado.abiertas, [i]: hoy() } }
    setEstado(nuevo)
    await espera(1100)
    const n = nuevo.orden[i]
    setRevela({ numero: n, ruleta: true, restantes: N - Object.keys(nuevo.abiertas).length, nota: CONFIG.mensajes[n] })
    ocupado.current = false
  }

  const cerrar = useCallback(() => {
    setRevela(r => {
      if (r?.ruleta && r.restantes === 0) setTimeout(() => lluvia(260), 300)
      return null
    })
  }, [])

  function entrar() {
    setDentro(true)
    setTimeout(() => lluvia(120), 1200)
  }

  function reiniciar() {
    setEstado(e => ({ orden: revolver(), abiertas: {}, sonido: e.sonido }))
    history.replaceState(null, '', location.pathname)
    setReinicio(false)
    setAviso({ t: 'Listo', s: 'Todas las cajitas están cerradas otra vez' })
  }

  const chip = todas ? '¡Abriste todas!' : puedeAbrir ? (CONFIG.unaPorDia ? 'Hoy te toca una cajita' : 'Escoge una cajita') : `Siguiente cajita en ${faltante()}`

  return (
    <>
      <Snow />
      <div className="estrellas" aria-hidden="true">
        {ESTRELLAS.map((e, k) => (
          <motion.span key={k} style={{ left: `${e.x}%`, top: `${e.y}%`, width: e.s, height: e.s }}
            animate={{ opacity: [0.15, 0.8, 0.15], scale: [0.7, 1.1, 0.7], rotate: [0, 45, 0] }}
            transition={{ repeat: Infinity, duration: 3.2, delay: e.d, ease: 'easeInOut' }} />
        ))}
      </div>

      <AnimatePresence>{!dentro && <Intro key="intro" para={CONFIG.para} de={CONFIG.de} onEntrar={entrar} />}</AnimatePresence>

      {dentro && (
        <main className="pagina">
          <header className="cabeza">
            <motion.div className="eyebrow" initial={{ opacity: 0, letterSpacing: '0.8em' }} animate={{ opacity: 1, letterSpacing: '0.28em' }} transition={{ delay: 0.5, duration: 0.9 }}>Para</motion.div>
            <h1 className="nombre" aria-label={CONFIG.para}>
              {[...CONFIG.para].map((ch, k) => (
                <motion.span key={k} aria-hidden="true"
                  initial={{ y: '70%', rotate: -12, scale: 0.4, opacity: 0 }}
                  animate={{ y: 0, rotate: 0, scale: 1, opacity: 1 }}
                  whileHover={{ y: -10, rotate: k % 2 ? 6 : -6, color: '#F3D27A' }}
                  transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.6 + k * 0.06 }}>
                  {ch === ' ' ? ' ' : ch}
                </motion.span>
              ))}
            </h1>
            <motion.p className="carta" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>{CONFIG.carta}</motion.p>
            <motion.div className="firma" initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ delay: 1.3, duration: 1.2, ease: 'easeInOut' }}>
              Con cariño, {CONFIG.de}
            </motion.div>
            <motion.div className="estado" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }}>
              <div className="progreso">
                <div className="barra"><motion.b animate={{ width: `${(abiertas / N) * 100}%` }} transition={{ type: 'spring', stiffness: 80, damping: 14 }} /></div>
                <span><motion.span key={abiertas} className="cuenta" initial={{ scale: 1.8, color: '#F3D27A' }} animate={{ scale: 1, color: '#FBF6EE' }}>{abiertas}</motion.span> de {N} abiertas</span>
              </div>
              <AnimatePresence mode="popLayout">
                <motion.div key={puedeAbrir || todas ? 'si' : 'no'} className={`chip ${puedeAbrir || todas ? 'listo' : ''}`}
                  initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
                  {chip}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </header>

          <div className="mosaico-wrap">
            <div className="mosaico">
              {Array.from({ length: N }, (_, i) => (
                <Gift key={i} i={i} ref={el => (refs.current[i] = el)}
                  clases={`${FORMAS[i]} ${COLORES[i]} ${PATRONES[i]}`}
                  tag={TAGS[i]}
                  numero={estado.abiertas[i] ? estado.orden[i] : null}
                  fecha={estado.abiertas[i] ? fechaCorta(estado.abiertas[i]) : ''}
                  onClick={() => tocar(i)} />
              ))}
            </div>
          </div>
          <footer className="pie">Hecho a mano por {CONFIG.de}</footer>
        </main>
      )}

      <motion.button className="sonido" aria-label={estado.sonido ? 'Silenciar' : 'Activar sonido'}
        whileTap={{ scale: 0.85, rotate: -10 }}
        onClick={() => { setEstado(e => ({ ...e, sonido: !e.sonido })); if (!estado.sonido) setTimeout(sonidos.tic, 50) }}>
        {estado.sonido ? ICON_ON : ICON_OFF}
      </motion.button>

      <Reveal datos={revela} de={CONFIG.de} onCerrar={cerrar} />

      <AnimatePresence>
        {aviso && (
          <motion.div className="aviso" role="status" initial={{ y: 140, x: '-50%', opacity: 0 }} animate={{ y: 0, x: '-50%', opacity: 1 }} exit={{ y: 140, x: '-50%', opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
            <motion.svg className="ico" viewBox="0 0 40 40" aria-hidden="true" animate={{ rotate: [0, -12, 10, -6, 0] }} transition={{ delay: 0.3, duration: 0.7 }}>
              <rect x="6" y="15" width="28" height="20" rx="3" fill="#E2463A" /><rect x="4" y="10" width="32" height="8" rx="2" fill="#B92F26" /><rect x="17" y="10" width="6" height="25" fill="#F4EDE2" /><path d="M20 10c-4-7-11-6-9-1 1 2 5 2 9 1zm0 0c4-7 11-6 9-1-1 2-5 2-9 1z" fill="#D9A93E" />
            </motion.svg>
            <div><b>{aviso.t}</b><span>{aviso.s === 'siguiente' ? `La siguiente se abre en ${faltante()}` : aviso.s}</span></div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reinicio && (
          <motion.div className="revela" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="tarjeta" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              <div className="eyebrow">Solo para ti</div>
              <h3>¿Reiniciar las cajitas?</h3>
              <p>Se cierran todas y los números se vuelven a revolver en este navegador.</p>
              <div className="botones">
                <button className="btn sec" onClick={() => { history.replaceState(null, '', location.pathname); setReinicio(false) }}>Dejar así</button>
                <button className="btn" onClick={reiniciar}>Reiniciar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas ref={confeti} className="confeti" aria-hidden="true" />
    </>
  )
}
