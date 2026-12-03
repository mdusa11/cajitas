import { useState } from 'react'
import { motion, useAnimate } from 'framer-motion'
import { sonidos } from '../sound.js'

const espera = ms => new Promise(r => setTimeout(r, ms))

export default function Intro({ para, de, onEntrar }) {
  const [scope, animate] = useAnimate()
  const [fase, setFase] = useState('cerrada')

  async function tocar() {
    if (fase !== 'cerrada') return
    setFase('tocando')
    sonidos.toc()
    await animate('.puerta', { rotate: [0, -2.5, 2, -1, 0, -2.5, 2, -1, 0], x: [0, -3, 3, 0, 0, -3, 3, 0, 0] }, { duration: 1.05 })
    setFase('abierta')
    sonidos.puerta()
    await Promise.all([
      animate('.hoja.izq', { rotateY: -112 }, { type: 'spring', stiffness: 60, damping: 12 }),
      animate('.hoja.der', { rotateY: 112 }, { type: 'spring', stiffness: 60, damping: 12, delay: 0.05 }),
      animate('.adorno', { opacity: 0, scale: 0.8 }, { duration: 0.35 }),
      animate('.luz', { opacity: 1, scale: 1.15 }, { duration: 0.9 }),
    ])
    await espera(150)
    onEntrar()
  }

  return (
    <motion.section
      ref={scope}
      className="intro"
      exit={{ opacity: 0, transition: { duration: 0.8, delay: 0.35 } }}
    >
      <div className="intro-in">
        <motion.div className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          Diciembre ya llegó
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, type: 'spring' }}>
          {de} te espera dentro
        </motion.h2>
        <motion.button
          className="puerta"
          onClick={tocar}
          aria-label="Tocar la puerta para entrar"
          initial={{ opacity: 0, y: 60, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ scale: 9, transition: { duration: 1.1, ease: [0.7, 0, 0.3, 1] } }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 120, damping: 14 }}
          whileHover={fase === 'cerrada' ? { scale: 1.03 } : undefined}
          whileTap={fase === 'cerrada' ? { scale: 0.98 } : undefined}
        >
          <span className="marco" />
          <span className="hueco"><motion.span className="luz" initial={{ opacity: 0.55, scale: 0.9 }} /></span>
          <motion.span className="hoja izq" style={{ transformPerspective: 900 }}><span className="tabla" /><span className="perilla" /></motion.span>
          <motion.span className="hoja der" style={{ transformPerspective: 900 }}><span className="tabla" /><span className="perilla" /></motion.span>
          <motion.svg className="corona adorno" viewBox="0 0 100 100" aria-hidden="true"
            animate={{ rotate: [0, 2, -2, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}>
            <circle cx="50" cy="50" r="36" fill="none" stroke="#1C5A3E" strokeWidth="14" />
            <circle cx="50" cy="50" r="36" fill="none" stroke="#2E7A55" strokeWidth="7" strokeDasharray="7 6" />
            {[[50, 14, 5, '#F3D27A'], [83, 62, 4.5, '#F4EDE2'], [18, 64, 4.5, '#F4EDE2'], [70, 22, 3.5, '#F4EDE2'], [28, 22, 3.5, '#F3D27A'], [50, 86, 4, '#F3D27A'], [86, 40, 3, '#E2463A'], [14, 40, 3, '#E2463A']].map(([x, y, r, c], k) => (
              <motion.circle key={k} cx={x} cy={y} r={r} fill={c}
                animate={{ opacity: [1, 0.35, 1] }} transition={{ repeat: Infinity, duration: 1.6, delay: k * 0.2 }} />
            ))}
            <path d="M50 86 l-12 12 M50 86 l12 12" stroke="#B92F26" strokeWidth="5" strokeLinecap="round" />
          </motion.svg>
          <span className="letrero adorno">{para}</span>
        </motion.button>
        <motion.div className="pista" initial={{ opacity: 0 }} animate={{ opacity: fase === 'cerrada' ? 1 : 0 }} transition={{ delay: fase === 'cerrada' ? 1 : 0 }}>
          <i />Toca la puerta para entrar
        </motion.div>
      </div>
    </motion.section>
  )
}
