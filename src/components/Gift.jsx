import { forwardRef, useImperativeHandle } from 'react'
import { motion, useAnimate, useMotionValue, useSpring } from 'framer-motion'
import { sonidos } from '../sound.js'

const MONO = (
  <svg viewBox="0 0 100 70" aria-hidden="true">
    <path d="M50 40C38 14 8 6 10 26c1 12 22 18 40 14z" fill="var(--rib)" />
    <path d="M50 40C62 14 92 6 90 26c-1 12-22 18-40 14z" fill="var(--rib)" />
    <path d="M50 40C42 22 22 18 22 27c0 6 14 12 28 13zM50 40c8-18 28-22 28-13 0 6-14 12-28 13z" fill="var(--rib2)" opacity=".55" />
    <path d="M47 42 34 68l9-3 5 6 4-29zM53 42l13 26-9-3-5 6-4-29z" fill="var(--rib)" />
    <ellipse cx="50" cy="40" rx="9" ry="8" fill="var(--rib2)" />
    <ellipse cx="47" cy="37" rx="4" ry="3" fill="#fff" opacity=".4" />
  </svg>
)

const cajaV = {
  hidden: i => ({ opacity: 0, y: -90, scale: 0.6, rotate: (i % 2 ? 1 : -1) * (6 + (i % 5) * 2) }),
  show: i => ({ opacity: 1, y: 0, scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 180, damping: 13, delay: 0.25 + i * 0.045 } }),
  hover: { scale: 1.035, y: -4, transition: { type: 'spring', stiffness: 300, damping: 15 } },
}
const tapaV = {
  show: { y: 0, rotate: 0 },
  hover: { y: '-28%', rotate: -3, transition: { type: 'spring', stiffness: 400, damping: 10 } },
}
const monoV = {
  show: { y: 0, rotate: 0, scale: 1 },
  hover: { y: '-30%', rotate: [0, -10, 8, -5, 0], scale: 1.1, transition: { rotate: { duration: 0.7 }, default: { type: 'spring', stiffness: 400, damping: 10 } } },
}

const Gift = forwardRef(function Gift({ i, clases, tag, numero, fecha, onClick }, ref) {
  const [scope, animate] = useAnimate()
  const rx = useMotionValue(0), ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 200, damping: 18 }), sry = useSpring(ry, { stiffness: 200, damping: 18 })
  const abierta = numero != null

  useImperativeHandle(ref, () => ({
    rect: () => scope.current.getBoundingClientRect(),
    async abrir() {
      rx.set(0); ry.set(0)
      sonidos.sacude()
      await animate(scope.current,
        { rotate: [0, -5, 5, -7, 7, -6, 6, -3, 0], scale: [1, 1.06, 1.06, 1.09, 1.09, 1.11, 1.11, 0.92, 1.05] },
        { duration: 1, ease: 'easeInOut' })
      sonidos.pop()
      animate('.destello', { opacity: [0, 1, 0], scale: [0.2, 1.7, 2.2] }, { duration: 1.1, ease: 'easeOut' })
      animate('.rayitos', { opacity: [0, 1, 0], scale: [0.4, 1.4], rotate: [0, 40] }, { duration: 1.2, ease: 'easeOut' })
      await Promise.all([
        animate('.tapa', { y: '-260%', x: '18%', rotate: -38, opacity: 0 }, { duration: 0.75, ease: [0.25, -0.4, 0.6, 1] }),
        animate('.mono', { y: '-420%', x: '-25%', rotate: 220, scale: 1.4, opacity: 0 }, { duration: 0.85, ease: [0.25, -0.3, 0.6, 1] }),
        animate(scope.current, { scale: 1, rotate: 0 }, { type: 'spring', stiffness: 300, damping: 12 }),
      ])
    },
    no() {
      sonidos.no()
      animate(scope.current, { x: [0, -8, 8, -6, 5, -2, 0] }, { duration: 0.45 })
    },
  }))

  function mover(e) {
    if (e.pointerType !== 'mouse') return
    const r = scope.current.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 18)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 18)
  }
  function salir() { rx.set(0); ry.set(0) }

  return (
    <motion.button
      ref={scope}
      className={`regalo ${clases} ${abierta ? 'abierta' : ''}`}
      custom={i}
      variants={cajaV}
      initial="hidden"
      animate="show"
      whileHover={abierta ? undefined : 'hover'}
      whileTap={{ scale: 0.96 }}
      onHoverStart={() => !abierta && sonidos.hover()}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 800 }}
      onPointerMove={mover}
      onPointerLeave={salir}
      onClick={onClick}
      aria-label={abierta ? `Cajita abierta: regalo ${numero}` : 'Cajita cerrada, toca para abrirla'}
    >
      <span className="sombra" />
      <span className="destello" />
      <span className="rayitos" />
      <span className="cuerpo">
        <span className="cinta" />
        {abierta && (
          <span className="interior">
            <motion.span className="num"
              initial={{ y: '60%', scale: 0.2, opacity: 0, rotate: -15 }}
              animate={{ y: 0, scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 11, delay: 0.05 }}>
              {numero}
            </motion.span>
            <motion.span className="cuando" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
              {fecha}
            </motion.span>
          </span>
        )}
      </span>
      {abierta && <motion.span className="brillo" initial={{ opacity: 0 }} animate={{ opacity: [0.35, 0.7, 0.35] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }} />}
      {!abierta && (
        <>
          <motion.span className="tapa" variants={tapaV}><span className="cinta" /></motion.span>
          <motion.span className="mono" variants={monoV}>{MONO}</motion.span>
          {tag && <span className="tag">{tag}</span>}
        </>
      )}
    </motion.button>
  )
})
export default Gift
