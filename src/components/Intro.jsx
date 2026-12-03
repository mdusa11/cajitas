import { useState } from 'react'
import { motion, useAnimate } from 'framer-motion'
import { sonidos, jingle } from '../sound.js'
import Luces from './Luces.jsx'

const espera = ms => new Promise(r => setTimeout(r, ms))
const FOCOS_ARCO = Array.from({ length: 9 }, (_, k) => {
  const a = Math.PI - (k / 8) * Math.PI
  return { left: 50 + 52 * Math.cos(a), top: 37 * (1 - Math.sin(a)) - 4, c: ['#FF4D4D', '#F3D27A', '#4ADE80', '#60A5FA'][k % 4] }
})

function Corona() {
  return (
    <motion.svg className="corona adorno" viewBox="0 0 100 100" aria-hidden="true"
      animate={{ rotate: [0, 3, -3, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}>
      <circle cx="50" cy="50" r="36" fill="none" stroke="#145C33" strokeWidth="15" />
      <circle cx="50" cy="50" r="36" fill="none" stroke="#2E9658" strokeWidth="8" strokeDasharray="6 5" />
      {[[50, 14, 5, '#F3D27A'], [83, 62, 4.5, '#FF4D4D'], [18, 64, 4.5, '#FF4D4D'], [70, 22, 3.5, '#F4EDE2'], [28, 22, 3.5, '#F3D27A'], [86, 40, 3, '#F3D27A'], [14, 40, 3, '#F4EDE2'], [32, 80, 3.5, '#F3D27A'], [68, 80, 3.5, '#F4EDE2']].map(([x, y, r, c], k) => (
        <motion.circle key={k} cx={x} cy={y} r={r} fill={c}
          animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.4, delay: k * 0.17 }} />
      ))}
      <path d="M50 84c-8-6-18-6-18 0s10 4 18 0c8 4 18 6 18 0s-10-6-18 0z" fill="#E2463A" />
      <path d="M50 84l-10 15 6-1 4 5M50 84l10 15-6-1-4 5" fill="#C9302C" />
      <circle cx="50" cy="84" r="4" fill="#B92F26" />
    </motion.svg>
  )
}

function Arbol() {
  return (
    <motion.div className="arbol" aria-hidden="true"
      initial={{ opacity: 0, scale: 0.6, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 120, damping: 12 }}>
      <motion.svg className="estrella-arbol" viewBox="0 0 40 40"
        animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 2.4 }}>
        <path d="M20 2l5 12 13 1-10 8 3 13-11-7-11 7 3-13L2 15l13-1z" fill="#F3D27A" stroke="#D9A93E" strokeWidth="1.5" />
      </motion.svg>
      <span className="pino p1" /><span className="pino p2" /><span className="pino p3" />
      {[[50, 22, 0], [38, 38, 1], [62, 40, 2], [30, 60, 3], [55, 58, 4], [72, 66, 5], [44, 72, 6], [24, 80, 7], [64, 82, 8], [80, 84, 9]].map(([x, y, k]) => (
        <span key={k} className="bolita" style={{ left: `${x}%`, top: `${y}%`, '--c': ['#FF4D4D', '#F3D27A', '#60A5FA', '#F4EDE2', '#4ADE80'][k % 5], animationDelay: `${k * 0.23}s` }} />
      ))}
      <span className="tronco" />
      <span className="regalito r1" /><span className="regalito r2" />
    </motion.div>
  )
}

export default function Intro({ puertas, onEntrar }) {
  const [scope, animate] = useAnimate()
  const [elegida, setElegida] = useState(null)

  async function tocar(id) {
    if (elegida) return
    setElegida(id)
    const sel = `.puerta-${id}`
    sonidos.toc()
    await animate(sel, { rotate: [0, -2.5, 2, -1, 0, -2.5, 2, -1, 0], x: [0, -3, 3, 0, 0, -3, 3, 0, 0] }, { duration: 1.05 })
    jingle()
    await Promise.all([
      animate(`${sel} .hoja.izq`, { rotateY: -115 }, { type: 'spring', stiffness: 55, damping: 11 }),
      animate(`${sel} .hoja.der`, { rotateY: 115 }, { type: 'spring', stiffness: 55, damping: 11, delay: 0.06 }),
      animate(`${sel} .adorno`, { opacity: 0, scale: 0.8 }, { duration: 0.35 }),
      animate(`${sel} .luz`, { opacity: 1, scale: 1.2 }, { duration: 1 }),
    ])
    await espera(700)
    onEntrar(id)
  }

  return (
    <motion.section ref={scope} className="intro" exit={{ opacity: 0, transition: { duration: 0.8, delay: 0.4 } }}>
      <Luces n={22} alto={44} className="luces-intro" />
      <motion.div className="luna" aria-hidden="true" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 1.2 }} />
      <div className="intro-in">
        <motion.div className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          Diciembre ya llegó
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.35, type: 'spring' }}>
          ¿Quién va a tocar?
        </motion.h2>
        <motion.p className="intro-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          Cada quien tiene su puerta y 14 regalos esperando.
        </motion.p>
        <div className="fachada">
          {puertas.map((p, k) => (
            <div key={p.id} className="lado" style={{ order: k === 0 ? 0 : 2 }}>
              <motion.button
                className={`puerta puerta-${p.id} ${p.tema}`}
                onClick={() => tocar(p.id)}
                aria-label={`Tocar la puerta de ${p.nombre}`}
                initial={{ opacity: 0, y: 70, scale: 0.85 }}
                animate={{ opacity: elegida && elegida !== p.id ? 0.35 : 1, y: 0, scale: elegida && elegida !== p.id ? 0.92 : 1, filter: elegida && elegida !== p.id ? 'grayscale(.6)' : 'grayscale(0)' }}
                exit={elegida === p.id ? { scale: 10, transition: { duration: 1.1, ease: [0.7, 0, 0.3, 1] } } : { opacity: 0 }}
                transition={{ delay: elegida ? 0 : 0.5 + k * 0.15, type: 'spring', stiffness: 120, damping: 14 }}
                whileHover={!elegida ? { scale: 1.04, y: -4 } : undefined}
                whileTap={!elegida ? { scale: 0.98 } : undefined}
              >
                <span className="marco" />
                {FOCOS_ARCO.map((f, j) => <span key={j} className="foco-arco" style={{ left: `${f.left}%`, top: `${f.top}%`, '--c': f.c, animationDelay: `${j * 0.18}s` }} />)}
                <span className="hueco"><motion.span className="luz" initial={{ opacity: 0.5, scale: 0.9 }} /></span>
                <motion.span className="hoja izq" style={{ transformPerspective: 900 }}><span className="tabla" /><span className="perilla" /></motion.span>
                <motion.span className="hoja der" style={{ transformPerspective: 900 }}><span className="tabla" /><span className="perilla" /></motion.span>
                <Corona />
                <span className="letrero adorno">{p.nombre}</span>
                <svg className="nevada" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M-4 38C-4 12 20-2 50-2s54 14 54 40c-6-4-10-8-14-5-4 3-6-7-14-9-6-2-12-6-20-4-4 1-6 6-10 2-6-6-16-4-22 2-6 6-12 2-16 8-4 4-8 2-12 6z" fill="#F7FBFF" />
                  <path d="M8 32c-2 4-2 9 0 10 2-1 2-6 0-10zM90 33c-2 4-2 8 0 9 2-1 2-5 0-9z" fill="#E4EEF6" />
                </svg>
              </motion.button>
              <motion.div className="placa" initial={{ opacity: 0 }} animate={{ opacity: elegida && elegida !== p.id ? 0.3 : 1 }} transition={{ delay: elegida ? 0 : 1 }}>
                Puerta de <b>{p.nombre}</b>
              </motion.div>
            </div>
          ))}
          <div className="lado centro" style={{ order: 1 }}><Arbol /></div>
        </div>
        <motion.div className="pista" initial={{ opacity: 0 }} animate={{ opacity: elegida ? 0 : 1 }} transition={{ delay: elegida ? 0 : 1.3 }}>
          <i />Toca tu puerta para entrar
        </motion.div>
      </div>
      <svg className="suelo" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 30 C40 10 80 26 120 18 S200 4 250 20 330 8 400 22 V60 H0z" fill="#DCE8F0" />
        <path d="M0 40 C50 26 100 40 160 30 S260 22 300 34 370 26 400 32 V60 H0z" fill="#F7FBFF" />
      </svg>
    </motion.section>
  )
}
