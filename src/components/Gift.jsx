import { forwardRef, useImperativeHandle } from 'react'
import { motion, useAnimate, useMotionValue, useSpring } from 'framer-motion'
import { sonidos, cascabeles } from '../sound.js'

const MONO = (
  <svg viewBox="0 0 100 70" aria-hidden="true">
    <path d="M50 40C38 14 8 6 10 26c1 12 22 18 40 14z" fill="var(--rib)" />
    <path d="M50 40C62 14 92 6 90 26c-1 12-22 18-40 14z" fill="var(--rib)" />
    <path d="M50 40C42 22 22 18 22 27c0 6 14 12 28 13zM50 40c8-18 28-22 28-13 0 6-14 12-28 13z" fill="var(--rib2)" opacity=".55" />
    <path d="M47 42 34 68l9-3 5 6 4-29zM53 42l13 26-9-3-5 6-4-29z" fill="var(--rib)" />
    <ellipse cx="50" cy="40" rx="9" ry="8" fill="var(--rib2)" />
    <ellipse cx="47" cy="37" rx="4" ry="3" fill="#fff" opacity=".45" />
  </svg>
)

const cajaV = {
  hidden: i => ({ opacity: 0, y: -110, scale: 0.5, rotate: (i % 2 ? 1 : -1) * (8 + (i % 5) * 3) }),
  show: i => ({ opacity: 1, y: 0, scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 170, damping: 12, delay: 0.35 + i * 0.07 } }),
  hover: { scale: 1.04, y: -5, transition: { type: 'spring', stiffness: 300, damping: 14 } },
}
const resorte = { type: 'spring', stiffness: 400, damping: 10 }
const tapaV = { show: { y: 0, rotate: 0 }, hover: { y: '-30%', rotate: -4, transition: resorte } }
const tapaRV = { show: { y: 0, rotateX: 0 }, hover: { y: '-34%', rotateX: 25, transition: resorte } }
const monoV = {
  show: { y: 0, rotate: 0, scale: 1 },
  hover: { y: '-30%', rotate: [0, -12, 9, -5, 0], scale: 1.12, transition: { rotate: { duration: 0.7 }, default: resorte } },
}
const papelV = k => ({ show: { y: 0, rotate: 0 }, hover: { y: '-22%', rotate: (k - 1) * 8, transition: { ...resorte, delay: k * 0.04 } } })
const cascoV = { show: { y: 0 }, hover: { y: '-18%', transition: resorte } }

function Interior({ numero, fecha }) {
  return (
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
  )
}

const Gift = forwardRef(function Gift({ i, spec, numero, fecha, onClick }, ref) {
  const { tipo, color, patron, tag } = spec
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
        { rotate: [0, -5, 5, -7, 7, -8, 8, -3, 0], scale: [1, 1.06, 1.06, 1.09, 1.09, 1.12, 1.12, 0.9, 1.06] },
        { duration: 1.05, ease: 'easeInOut' })
      sonidos.pop(); cascabeles(10)
      animate('.destello', { opacity: [0, 1, 0], scale: [0.2, 1.8, 2.4] }, { duration: 1.2, ease: 'easeOut' })
      animate('.rayitos', { opacity: [0, 1, 0], scale: [0.4, 1.5], rotate: [0, 50] }, { duration: 1.3, ease: 'easeOut' })
      const v = [animate(scope.current, { scale: 1, rotate: 0 }, { type: 'spring', stiffness: 300, damping: 12 })]
      const sale = [0.25, -0.4, 0.6, 1]
      if (tipo === 'caja') v.push(
        animate('.tapa', { y: '-280%', x: '20%', rotate: -40, opacity: 0 }, { duration: 0.8, ease: sale }),
        animate('.mono', { y: '-440%', x: '-25%', rotate: 230, scale: 1.4, opacity: 0 }, { duration: 0.9, ease: sale }))
      if (tipo === 'redonda') v.push(
        animate('.tapa', { y: '-320%', rotateX: 720, rotate: 14, opacity: 0 }, { duration: 1, ease: sale }),
        animate('.mono', { y: '-460%', x: '30%', rotate: -260, scale: 1.3, opacity: 0 }, { duration: 0.95, ease: sale }))
      if (tipo === 'bolsa') v.push(
        animate('.papelito.a', { y: '-320%', x: '-90%', rotate: -120, opacity: 0 }, { duration: 0.9, ease: sale }),
        animate('.papelito.b', { y: '-380%', rotate: 200, opacity: 0 }, { duration: 1, ease: sale }),
        animate('.papelito.c', { y: '-320%', x: '90%', rotate: 140, opacity: 0 }, { duration: 0.9, ease: sale }),
        animate('.etiqueta', { rotate: [0, 50, -35, 20, 0] }, { duration: 1 }))
      if (tipo === 'esfera') v.push(
        animate('.casco', { y: '-260%', rotate: 50, opacity: 0 }, { duration: 0.7, ease: sale }),
        animate('.media.a', { x: '-75%', y: '45%', rotate: -50, opacity: 0 }, { duration: 0.85, ease: sale }),
        animate('.media.b', { x: '75%', y: '45%', rotate: 50, opacity: 0 }, { duration: 0.85, ease: sale }))
      await Promise.all(v)
    },
    no() {
      sonidos.no()
      animate(scope.current, { x: [0, -9, 9, -6, 5, -2, 0] }, { duration: 0.45 })
    },
  }))

  function mover(e) {
    if (e.pointerType !== 'mouse') return
    const r = scope.current.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 20)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 20)
  }

  const cerrada = !abierta
  return (
    <motion.button
      ref={scope}
      className={`regalo t-${tipo} ${color} ${patron} ${abierta ? 'abierta' : ''}`}
      custom={i}
      variants={cajaV}
      initial="hidden"
      animate="show"
      whileHover={abierta ? undefined : 'hover'}
      whileTap={{ scale: 0.95 }}
      onHoverStart={() => !abierta && sonidos.hover()}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 800, '--a': spec.a, '--ad': spec.ad }}
      onPointerMove={mover}
      onPointerLeave={() => { rx.set(0); ry.set(0) }}
      onClick={onClick}
      aria-label={abierta ? `Regalo abierto: número ${numero}` : 'Regalo cerrado, toca para abrirlo'}
    >
      <span className="sombra" />
      <span className="destello" />
      <span className="rayitos" />

      {(tipo === 'caja' || tipo === 'redonda') && (
        <>
          <span className="cuerpo"><span className="cinta" />{abierta && <Interior numero={numero} fecha={fecha} />}</span>
          {cerrada && <motion.span className="tapa" variants={tipo === 'redonda' ? tapaRV : tapaV}><span className="cinta" /></motion.span>}
          {cerrada && <motion.span className="mono" variants={monoV}>{MONO}</motion.span>}
        </>
      )}

      {tipo === 'bolsa' && (
        <>
          <svg className="asas" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M22 60 C22 10 44 10 44 60" /><path d="M56 60 C56 10 78 10 78 60" />
          </svg>
          {cerrada && ['a', 'b', 'c'].map((k, j) => <motion.span key={k} className={`papelito ${k}`} variants={papelV(j)} />)}
          <span className="cuerpo"><span className="doblez" />{abierta && <Interior numero={numero} fecha={fecha} />}</span>
          <motion.span className="etiqueta" animate={{ rotate: [-6, 6, -6] }} transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}>
            <svg viewBox="0 0 20 20"><path d="M10 2l2.4 5.6 6 .5-4.6 4 1.4 5.9L10 15l-5.2 3 1.4-5.9-4.6-4 6-.5z" fill="var(--wrap)" /></svg>
          </motion.span>
        </>
      )}

      {tipo === 'esfera' && (
        <motion.span className="colgante" animate={abierta ? { rotate: 0 } : { rotate: [-5, 5, -5] }} transition={{ repeat: abierta ? 0 : Infinity, duration: 3 + (i % 3) * 0.4, ease: 'easeInOut' }}>
          <span className="hilo" />
          {cerrada && <motion.span className="casco" variants={cascoV} />}
          <span className={`bola ${abierta ? 'abierta' : ''}`}>
            {cerrada ? (<><span className="media a"><span className="faja" /></span><span className="media b"><span className="faja" /></span><span className="reflejo" /></>)
              : <Interior numero={numero} fecha={fecha} />}
          </span>
        </motion.span>
      )}

      {abierta && tipo !== 'esfera' && <motion.span className="brillo" initial={{ opacity: 0 }} animate={{ opacity: [0.35, 0.8, 0.35] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }} />}
      {cerrada && tag && <span className="tag">{tag}</span>}
    </motion.button>
  )
})
export default Gift
