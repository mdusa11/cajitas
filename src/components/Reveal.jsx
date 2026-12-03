import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sonidos, cascabeles } from '../sound.js'
import { lluvia } from '../fx.js'
import Acebo from './Acebo.jsx'

const VUELTAS = 24
const DUR = 2.5

function Carrete({ numero, total, onFin }) {
  const tira = useMemo(() => {
    const t = Array.from({ length: VUELTAS }, () => 1 + Math.floor(Math.random() * total))
    t.push(numero)
    return t
  }, [numero, total])
  useEffect(() => {
    const ids = []
    for (let k = 0; k < VUELTAS; k++) {
      const p = (k + 1) / VUELTAS
      ids.push(setTimeout(sonidos.tic, DUR * 1000 * (1 - Math.pow(1 - p, 2.6)) * 0.9))
    }
    return () => ids.forEach(clearTimeout)
  }, [])
  return (
    <span className="carrete">
      <motion.span className="tira" initial={{ y: 0 }} animate={{ y: `-${VUELTAS}em` }}
        transition={{ duration: DUR, ease: [0.12, 0.8, 0.28, 1.04] }} onAnimationComplete={onFin}>
        {tira.map((n, k) => <span key={k}>{n}</span>)}
      </motion.span>
    </span>
  )
}

const CHISPAS = Array.from({ length: 14 }, (_, k) => k)

export default function Reveal({ datos, de, total, onCerrar }) {
  const [listo, setListo] = useState(false)
  const boton = useRef(null)
  useEffect(() => { setListo(datos ? !datos.ruleta : false) }, [datos])
  useEffect(() => { if (datos) boton.current?.focus({ preventScroll: true }) }, [datos])
  useEffect(() => {
    if (!datos) return
    const esc = e => e.key === 'Escape' && onCerrar()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [datos, onCerrar])

  function fin() {
    setListo(true)
    sonidos.ta(); cascabeles(14, 0.06)
    lluvia()
  }

  return (
    <AnimatePresence>
      {datos && (
        <motion.div className="revela" role="dialog" aria-modal="true" aria-labelledby="revTitulo"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={e => e.target === e.currentTarget && onCerrar()}>
          <motion.div className="tarjeta"
            initial={{ scale: 0.3, rotate: -14, y: 100, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
            exit={{ scale: 0.6, rotate: 8, y: 80, opacity: 0, transition: { duration: 0.3 } }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
            <motion.div className="rayos" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 22, ease: 'linear' }} />
            <span className="costura" />
            <Acebo className="acebo-tl" />
            <Acebo className="acebo-br" lado={-1} />
            <motion.div className="eyebrow" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              {datos.ruleta ? '¡Sorpresa navideña!' : `Abierto el ${datos.fecha}`}
            </motion.div>
            <div className="gran-wrap">
              <AnimatePresence>
                {listo && CHISPAS.map(k => (
                  <motion.span key={k} className="chispa" style={{ '--c': k % 3 === 0 ? '#E2463A' : k % 3 === 1 ? '#D9A93E' : '#1F7A45' }}
                    initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.2, 1.1, 0.5], rotate: [0, 180], x: Math.cos((k * Math.PI) / 7) * 130, y: Math.sin((k * Math.PI) / 7) * 95 }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.015 * k }} />
                ))}
              </AnimatePresence>
              <motion.div className={`gran ${listo ? 'listo' : 'rueda'}`}
                animate={listo && datos.ruleta ? { scale: [1, 1.3, 0.92, 1.06, 1], rotate: [0, -6, 4, 0] } : {}}
                transition={{ duration: 0.75 }}>
                {datos.ruleta && !listo ? <Carrete numero={datos.numero} total={total} onFin={fin} /> : datos.numero}
              </motion.div>
            </div>
            <motion.h3 id="revTitulo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
              {datos.ruleta ? (listo ? `¡Te tocó el regalo número ${datos.numero}!` : 'Te tocó el regalo número…') : 'Este era el regalo'}
            </motion.h3>
            <AnimatePresence>
              {listo && (
                <motion.div key="txt" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                  <p>{datos.ruleta
                    ? (datos.restantes ? `Pídele a ${de} tu regalo número ${datos.numero}. Te quedan ${datos.restantes} por abrir.` : `¡Era el último! Pídele a ${de} tu regalo número ${datos.numero}.`)
                    : `Número ${datos.numero} de ${total}.`}</p>
                  {datos.nota && (
                    <motion.div className="nota" initial={{ rotate: -4, scale: 0.8, opacity: 0 }} animate={{ rotate: -1.5, scale: 1, opacity: 1 }} transition={{ delay: 0.35, type: 'spring' }}>
                      {datos.nota}
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <motion.button ref={boton} className="btn" onClick={onCerrar}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: listo ? 1 : 0.35, y: 0 }}
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94, y: 3 }}>
              {datos.ruleta ? '¡Lo quiero!' : 'Cerrar'}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
