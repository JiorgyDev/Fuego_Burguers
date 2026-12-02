import { useState, useEffect, useRef } from 'react'
import {
  motion,
  AnimatePresence,
  animate,
  useScroll,
  useTransform,
} from 'framer-motion'

// El splash solo se muestra la primera vez que entras en la sesión.
// Si ya lo viste, SD vale 0: no se muestra y el hero arranca sin esperar.
// (Para volver a verlo: cierra la pestaña o borra "fuego-splash" en sessionStorage.)
const KEY = 'fuego-splash'
let visto = false
try {
  visto = sessionStorage.getItem(KEY) === '1'
} catch {
  /* sin sessionStorage: se muestra siempre */
}
export const SD = visto ? 0 : 1.8 // duración del splash en segundos

// chispas de fuego que suben (posiciones fijas, sin azar)
const SPARKS = Array.from({ length: 24 }, (_, i) => ({
  l: (i * 37 + 11) % 100,
  s: 2 + (i % 3) * 1.6,
  d: (i * 0.21) % 2.4,
  t: 3 + (i % 4) * 0.7,
}))

export default function Splash({ onDone }) {
  const [n, setN] = useState(0)
  const cerrado = useRef(false)

  // Cierra una sola vez, venga de donde venga (tiempo, botón, tecla o scroll)
  const cerrar = () => {
    if (cerrado.current) return
    cerrado.current = true
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* ignorar */
    }
    onDone()
  }

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const c = animate(0, 100, {
        duration: SD - 0.4,
        ease: 'easeInOut',
        onUpdate: v => setN(Math.round(v)),
      }),
      t = setTimeout(cerrar, SD * 1000)

    // Cualquier tecla, rueda o toque salta el splash
    const saltar = () => cerrar()
    window.addEventListener('keydown', saltar)
    window.addEventListener('wheel', saltar, { passive: true })
    window.addEventListener('touchstart', saltar, { passive: true })

    return () => {
      c.stop()
      clearTimeout(t)
      window.removeEventListener('keydown', saltar)
      window.removeEventListener('wheel', saltar)
      window.removeEventListener('touchstart', saltar)
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <motion.div
      exit={{ y: '-100%', transition: { duration: 0.7, ease: [0.8, 0, 0.2, 1] } }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 50% 45%,#4a120a 0%,#2a0a06 55%,#140403 100%)',
        color: '#fff4e6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {SPARKS.map((p, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: -12,
            left: p.l + '%',
            width: p.s,
            height: p.s,
            borderRadius: '50%',
            background: '#f77f00',
            boxShadow: '0 0 8px #f77f00',
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: '-105vh', opacity: [0, 0.9, 0.9, 0] }}
          transition={{
            duration: p.t + 1.5,
            delay: p.d,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}

      <div
        style={{
          position: 'relative',
          width: 'min(62vw,300px)',
          aspectRatio: '1',
        }}
      >
        <motion.div
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, borderRadius: '50%' }}
          initial={{ opacity: 0, boxShadow: '0 0 0 0 rgba(247,127,0,0)' }}
          animate={{
            opacity: 1,
            boxShadow: [
              '0 0 0 0 rgba(247,127,0,0)',
              '0 0 70px 10px rgba(247,127,0,.45)',
              '0 0 35px 4px rgba(247,127,0,.25)',
            ],
          }}
          transition={{ duration: 1.6, delay: 0.2 }}
        />
        <motion.div
          role="img"
          aria-label="Fuego Hamburguesas"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'radial-gradient(circle at 50% 35%,#f77f00 0%,#d62828 60%,#8f1d14 100%)',
          }}
          initial={{ opacity: 0, scale: 0.7, filter: 'blur(14px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <span style={{ fontSize: 'clamp(3.5rem,16vw,6rem)', lineHeight: 1 }}>
            🔥
          </span>
          <span
            style={{
              fontFamily: "'DM Serif Display',serif",
              fontSize: 'clamp(1.8rem,8vw,3rem)',
              letterSpacing: '.12em',
              textTransform: 'uppercase',
              color: '#fff4e6',
            }}
          >
            Fuego
          </span>
        </motion.div>
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-5%',
            width: '110%',
            height: '110%',
            transform: 'rotate(-90deg)',
          }}
        >
          <motion.circle
            cx="50"
            cy="50"
            r="49"
            fill="none"
            stroke="#f77f00"
            strokeWidth=".7"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: 0.2, ease: 'easeInOut' }}
          />
        </svg>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
        style={{
          marginTop: '2rem',
          letterSpacing: '.35em',
          fontSize: '.8rem',
          color: '#f77f00',
          textTransform: 'uppercase',
        }}
      >
        Hamburguesas · Papas · Club
      </motion.p>

      <div
        style={{
          position: 'absolute',
          left: '1.5rem',
          bottom: '.5rem',
          fontFamily: "'DM Serif Display',serif",
          fontSize: 'clamp(3rem,12vw,7rem)',
          color: '#f77f00',
          lineHeight: 1,
        }}
      >
        {n}%
      </div>

      <button
        onClick={cerrar}
        style={{
          position: 'absolute',
          right: '1.5rem',
          bottom: '1.5rem',
          background: 'transparent',
          color: '#fff4e6',
          border: '1px solid #fff4e666',
          borderRadius: 99,
          padding: '.45rem 1rem',
          cursor: 'pointer',
          font: 'inherit',
          fontSize: '.85rem',
        }}
      >
        Saltar
      </button>
    </motion.div>
  )
}

const B = [
  [6, 14, 26],
  [84, 12, 40],
  [18, 66, 34],
  [74, 58, 22],
  [48, 6, 18],
  [92, 78, 30],
  [4, 42, 20],
  [58, 82, 16],
]

function Bean({ l, t, s, i, sy }) {
  const y = useTransform(sy, v => -v * (0.08 + i * 0.04))

  return (
    <motion.span
      style={{
        position: 'absolute',
        left: l + '%',
        top: t + '%',
        y,
        fontSize: s,
        lineHeight: 1,
      }}
      animate={{ rotate: [0, 18, -12, 0] }}
      transition={{ duration: 6 + i, repeat: Infinity, ease: 'easeInOut' }}
    >
      {i % 2 ? '🍟' : '🔥'}
    </motion.span>
  )
}

export function Beans() {
  const { scrollY } = useScroll()

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: 0.85,
      }}
    >
      {B.map(([l, t, s], i) => (
        <Bean key={i} l={l} t={t} s={s} i={i} sy={scrollY} />
      ))}
    </div>
  )
}

export function Rot() {
  const W = ['Fuego', 'Sabor', 'Club', 'Hamburguesas'],
    [i, setI] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setI(x => (x + 1) % W.length), 2000)
    return () => clearInterval(t)
  }, [])

  return (
    <div
      style={{
        height: '1.3em',
        overflow: 'hidden',
        fontFamily: "'DM Serif Display',serif",
        fontSize: 'clamp(1.6rem,4vw,2.6rem)',
        color: '#f77f00',
        margin: '1rem 0',
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.4 }}
        >
          {W[i]}.
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export const Roll = ({ t }) => (
  <motion.span
    initial="i"
    whileHover="h"
    style={{
      display: 'inline-block',
      overflow: 'hidden',
      height: '1.4em',
      lineHeight: '1.4em',
      verticalAlign: 'bottom',
    }}
  >
    <motion.span
      variants={{ i: { y: 0 }, h: { y: '-1.4em' } }}
      transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ display: 'block' }}
    >
      <span style={{ display: 'block' }}>{t}</span>
      <span style={{ display: 'block', color: '#f77f00' }}>{t}</span>
    </motion.span>
  </motion.span>
)