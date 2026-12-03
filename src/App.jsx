import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PERSONAS, PUERTAS, UNA_POR_DIA } from './config.js'
import { N, cargar, nuevo, guardar, hoy, fechaCorta, faltante, revolver, cargarSonido, guardarSonido } from './store.js'
import { sonidos, setSonido, jingle } from './sound.js'
import { montarConfeti, explotar, lluvia, fuegos } from './fx.js'
import Intro from './components/Intro.jsx'
import Gift from './components/Gift.jsx'
import Reveal from './components/Reveal.jsx'
import Snow from './components/Snow.jsx'
import Luces from './components/Luces.jsx'
import Acebo from './components/Acebo.jsx'

// [tipo, color, patrón, área en celular (4 col), área en compu (7 col), etiqueta]
const SPECS = [
  ['caja', 'c-oro', 'p-puntos', '1/1/3/3', '1/1/3/3', 'La grandota'],
  ['esfera', 'c-rojo', 'p-rayas', '1/3/2/4', '1/3/2/4'],
  ['bolsa', 'c-verde', 'p-cuadros', '1/4/3/5', '1/4/2/6'],
  ['redonda', 'c-crema', 'p-copos', '2/3/3/4', '1/6/3/7'],
  ['caja', 'c-rojo', 'p-baston', '3/1/4/2', '1/7/2/8'],
  ['caja', 'c-verde', 'p-estrellas', '3/2/4/4', '2/3/3/4'],
  ['esfera', 'c-oro', 'p-copos', '3/4/4/5', '2/4/3/5'],
  ['bolsa', 'c-rojo', 'p-puntos', '4/1/6/2', '2/5/3/6'],
  ['redonda', 'c-rojo', 'p-cuadros', '4/2/5/3', '2/7/4/8'],
  ['esfera', 'c-verde', 'p-estrellas', '4/3/5/4', '3/1/4/2'],
  ['caja', 'c-crema', 'p-rayas', '4/4/5/5', '3/2/4/4', 'Frágil'],
  ['esfera', 'c-plata', 'p-rayas', '5/2/6/3', '3/4/4/5'],
  ['caja', 'c-verde', 'p-puntos', '5/3/6/4', '3/5/4/6'],
  ['bolsa', 'c-oro', 'p-estrellas', '5/4/6/5', '3/6/4/7'],
]
const CAMBIO_VERDE = { 'c-rojo': 'c-verde', 'c-verde': 'c-rojo' }
const specsDe = tema => SPECS.map(([tipo, color, patron, a, ad, tag]) => ({
  tipo, patron, a, ad, tag, color: tema === 'verde' ? (CAMBIO_VERDE[color] || color) : color,
}))
const espera = ms => new Promise(r => setTimeout(r, ms))

const ICON_ON = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>
const ICON_OFF = <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m16 9 6 6M22 9l-6 6" /></svg>
const ESTRELLAS = Array.from({ length: 16 }, (_, k) => ({ x: (k * 37 + 11) % 100, y: (k * 53 + 7) % 100, s: 6 + (k % 4) * 3, d: (k % 5) * 0.7 }))

export default function App() {
  const [persona, setPersona] = useState(null)
  const [estados, setEstados] = useState(() => Object.fromEntries(PUERTAS.map(id => [id, cargar(id, PERSONAS[id].previas)])))
  const [sonido, setSonidoSt] = useState(cargarSonido)
  const [revela, setRevela] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [final, setFinal] = useState(false)
  const [, setTic] = useState(0)
  const [reinicio, setReinicio] = useState(() => location.hash === '#reiniciar')
  const refs = useRef([])
  const ocupado = useRef(false)
  const confeti = useRef(null)

  const P = persona ? PERSONAS[persona] : null
  const estado = persona ? estados[persona] : null

  useEffect(() => { for (const id of PUERTAS) guardar(id, estados[id]) }, [estados])
  useEffect(() => { setSonido(sonido); guardarSonido(sonido) }, [sonido])
  useEffect(() => { document.body.dataset.tema = P ? P.tema : 'noche'; scrollTo(0, 0) }, [persona])
  useEffect(() => montarConfeti(confeti.current), [])
  useEffect(() => { const id = setInterval(() => setTic(t => t + 1), 1000); return () => clearInterval(id) }, [])
  useEffect(() => { if (!aviso) return; const id = setTimeout(() => setAviso(null), 4200); return () => clearTimeout(id) }, [aviso])
  useEffect(() => {
    const h = () => setReinicio(location.hash === '#reiniciar')
    addEventListener('hashchange', h); return () => removeEventListener('hashchange', h)
  }, [])

  const abiertas = estado ? Object.keys(estado.abiertas).length : 0
  const puedeAbrir = estado && (!UNA_POR_DIA || !Object.values(estado.abiertas).includes(hoy()))
  const todas = abiertas === N

  async function tocar(i) {
    if (ocupado.current || !persona) return
    const g = refs.current[i]
    if (estado.abiertas[i]) {
      const n = estado.orden[i]
      setRevela({ numero: n, ruleta: false, fecha: fechaCorta(estado.abiertas[i]), nota: P.mensajes[n] })
      return
    }
    if (!puedeAbrir) { g.no(); setAviso({ t: 'Hoy ya abriste tu regalo', s: 'siguiente' }); return }
    ocupado.current = true
    await g.abrir()
    const r = g.rect()
    explotar(r.left + r.width / 2, r.top + r.height / 3, 130)
    sonidos.abre()
    const nuevo = { ...estado, abiertas: { ...estado.abiertas, [i]: hoy() } }
    setEstados(e => ({ ...e, [persona]: nuevo }))
    await espera(1100)
    const n = nuevo.orden[i]
    setRevela({ numero: n, ruleta: true, restantes: N - Object.keys(nuevo.abiertas).length, nota: P.mensajes[n] })
    ocupado.current = false
  }

  const cerrar = useCallback(() => {
    setRevela(r => {
      if (r?.ruleta && r.restantes === 0) setTimeout(() => { setFinal(true); fuegos(10); jingle() }, 400)
      return null
    })
  }, [])

  function entrar(id) {
    refs.current = []
    setPersona(id)
    setTimeout(() => lluvia(140), 1300)
  }

  function reiniciar(ids) {
    setEstados(e => ({ ...e, ...Object.fromEntries(ids.map(id => [id, nuevo(PERSONAS[id].previas)])) }))
    history.replaceState(null, '', location.pathname)
    setReinicio(false)
    setAviso({ t: 'Listo', s: 'Los regalos están cerrados otra vez' })
  }

  const chip = todas ? '¡Abriste todos!' : puedeAbrir ? (UNA_POR_DIA ? 'Hoy te toca un regalo' : 'Escoge un regalo') : `Siguiente regalo en ${faltante()}`
  const specs = P ? specsDe(P.tema) : []

  return (
    <>
      <div className="estrellas" aria-hidden="true">
        {ESTRELLAS.map((e, k) => (
          <motion.span key={k} style={{ left: `${e.x}%`, top: `${e.y}%`, width: e.s, height: e.s }}
            animate={{ opacity: [0.1, 0.85, 0.1], scale: [0.6, 1.15, 0.6], rotate: [0, 45, 0] }}
            transition={{ repeat: Infinity, duration: 3.2, delay: e.d, ease: 'easeInOut' }} />
        ))}
      </div>

      <AnimatePresence>
        {!persona && <Intro key="intro" puertas={PUERTAS.map(id => ({ id, nombre: PERSONAS[id].para, tema: PERSONAS[id].tema }))} onEntrar={entrar} />}
      </AnimatePresence>

      {persona && (
        <main className="pagina" key={persona}>
          <Luces n={24} alto={40} className="luces-top" />
          <header className="cabeza">
            <motion.div className="eyebrow" initial={{ opacity: 0, letterSpacing: '0.8em' }} animate={{ opacity: 1, letterSpacing: '0.28em' }} transition={{ delay: 0.5, duration: 0.9 }}>Feliz Navidad</motion.div>
            <div className="nombre-fila">
              <Acebo className="acebo-nombre" />
              <h1 className="nombre" aria-label={P.para}>
                {[...P.para].map((ch, k) => (
                  <motion.span key={k} aria-hidden="true"
                    initial={{ y: '80%', rotate: -14, scale: 0.3, opacity: 0 }}
                    animate={{ y: 0, rotate: 0, scale: 1, opacity: 1 }}
                    whileHover={{ y: -12, rotate: k % 2 ? 8 : -8, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 11, delay: 0.6 + k * 0.07 }}>
                    {ch === ' ' ? ' ' : ch}
                  </motion.span>
                ))}
              </h1>
              <Acebo className="acebo-nombre" lado={-1} />
            </div>
            <motion.p className="carta" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>{P.carta}</motion.p>
            <motion.div className="firma" initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ delay: 1.3, duration: 1.2, ease: 'easeInOut' }}>
              Con cariño, {P.de}
            </motion.div>
            <motion.div className="estado" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }}>
              <div className="progreso">
                <div className="barra"><motion.b animate={{ width: `${(abiertas / N) * 100}%` }} transition={{ type: 'spring', stiffness: 80, damping: 14 }} /></div>
                <span><motion.span key={abiertas} className="cuenta" initial={{ scale: 1.8 }} animate={{ scale: 1 }}>{abiertas}</motion.span> de {N} abiertos</span>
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
              {specs.map((s, i) => (
                <Gift key={i} i={i} ref={el => (refs.current[i] = el)} spec={s}
                  numero={estado.abiertas[i] ? estado.orden[i] : null}
                  fecha={estado.abiertas[i] ? fechaCorta(estado.abiertas[i]) : ''}
                  onClick={() => tocar(i)} />
              ))}
            </div>
          </div>
          <footer className="pie">
            <svg className="montones" viewBox="0 0 400 50" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 26 C50 8 90 24 140 14 S230 2 280 18 360 6 400 16 V50 H0z" fill="#DCE8F0" />
              <path d="M0 36 C60 22 110 36 170 26 S270 18 310 30 380 22 400 28 V50 H0z" fill="#F7FBFF" />
            </svg>
            <span>Hecho con cariño por {P.de}</span>
          </footer>
        </main>
      )}

      <Snow />

      <AnimatePresence>
        {persona && (
          <motion.button className="volver" onClick={() => { setPersona(null); setFinal(false) }}
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: 0.6 }}
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            Puertas
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button className="sonido" aria-label={sonido ? 'Silenciar' : 'Activar sonido'}
        whileTap={{ scale: 0.85, rotate: -10 }}
        onClick={() => { setSonidoSt(s => !s); if (!sonido) setTimeout(sonidos.tic, 50) }}>
        {sonido ? ICON_ON : ICON_OFF}
      </motion.button>

      <Reveal datos={revela} de={P?.de} total={N} onCerrar={cerrar} />

      <AnimatePresence>
        {final && P && (
          <motion.div className="revela final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="tarjeta" initial={{ scale: 0.3, y: 120 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 12 }}>
              <span className="costura" />
              <Acebo className="acebo-tl" /><Acebo className="acebo-br" lado={-1} />
              <div className="eyebrow">14 de 14</div>
              <h3 className="final-t">¡Feliz Navidad, {P.para}!</h3>
              <p>Abriste todos tus regalos. Con todo el cariño de {P.de}.</p>
              <motion.button className="btn" onClick={() => setFinal(false)} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}>Ver mis regalos</motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aviso && (
          <motion.div className="aviso" role="status" initial={{ y: 140, x: '-50%', opacity: 0 }} animate={{ y: 0, x: '-50%', opacity: 1 }} exit={{ y: 140, x: '-50%', opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}>
            <motion.svg className="ico" viewBox="0 0 40 40" aria-hidden="true" animate={{ rotate: [0, -14, 12, -6, 0] }} transition={{ delay: 0.3, duration: 0.7 }}>
              <rect x="6" y="15" width="28" height="20" rx="3" fill="#E2463A" /><rect x="4" y="10" width="32" height="8" rx="2" fill="#B92F26" /><rect x="17" y="10" width="6" height="25" fill="#F4EDE2" /><path d="M20 10c-4-7-11-6-9-1 1 2 5 2 9 1zm0 0c4-7 11-6 9-1-1 2-5 2-9 1z" fill="#D9A93E" />
            </motion.svg>
            <div><b>{aviso.t}</b><span>{aviso.s === 'siguiente' ? `El siguiente se abre en ${faltante()}` : aviso.s}</span></div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reinicio && (
          <motion.div className="revela" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="tarjeta" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              <div className="eyebrow">Solo para pruebas</div>
              <h3>¿Reiniciar regalos?</h3>
              <p>Se cierran y los números se vuelven a revolver en este navegador.</p>
              <div className="botones">
                {PUERTAS.map(id => <button key={id} className="btn" onClick={() => reiniciar([id])}>{PERSONAS[id].para}</button>)}
                <button className="btn" onClick={() => reiniciar(PUERTAS)}>Los dos</button>
              </div>
              <button className="btn sec" onClick={() => { history.replaceState(null, '', location.pathname); setReinicio(false) }}>Dejar así</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas ref={confeti} className="confeti" aria-hidden="true" />
    </>
  )
}
