import { useState, useEffect, useRef } from 'react'
import {
  motion,
  AnimatePresence,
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
export const SD = visto ? 0 : 2.6 // duración del splash en segundos

// brasas que suben (posiciones fijas, sin azar)
const EMBERS = Array.from({ length: 32 }, (_, i) => ({
  l: (i * 29 + 7) % 100,
  s: 2 + (i % 4) * 1.4,
  d: (i * 0.17) % 2.2,
  t: 3.2 + (i % 5) * 0.6,
  x: ((i % 7) - 3) * 14,
}))

const LETRAS = 'FUEGO'.split('')

export default function Splash({ onDone }) {
  const cerrado = useRef(false)
  const omitir = SD === 0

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
    // Si ya se vio en esta sesión, no se muestra nada
    if (omitir) {
      cerrar()
      return
    }
    document.body.style.overflow = 'hidden'
    const t = setTimeout(cerrar, SD * 1000)

    // Cualquier tecla, rueda o toque salta el splash
    const saltar = () => cerrar()
    window.addEventListener('keydown', saltar)
    window.addEventListener('wheel', saltar, { passive: true })
    window.addEventListener('touchstart', saltar, { passive: true })

    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', saltar)
      window.removeEventListener('wheel', saltar)
      window.removeEventListener('touchstart', saltar)
      document.body.style.overflow = ''
    }
  }, [])

  if (omitir) return null

  return (
    <motion.div
      role="status"
      aria-label="Cargando Fuego Burger"
      initial={{ clipPath: 'circle(150% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{
        clipPath: 'circle(0% at 50% 50%)',
        transition: { duration: 0.85, ease: [0.7, 0, 0.2, 1] },
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        overflow: 'hidden',
        background:
          'radial-gradient(ellipse at 50% 60%, #5a160a 0%, #2a0a06 48%, #0f0302 100%)',
        color: '#fff4e6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Resplandor de calor que respira detrás de todo */}
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '50%',
          top: '58%',
          width: 'min(120vw, 900px)',
          aspectRatio: '1',
          x: '-50%',
          y: '-50%',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(247,127,0,.38) 0%, rgba(214,40,40,.18) 38%, transparent 68%)',
          filter: 'blur(10px)',
        }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: [0, 1, 0.75, 1], scale: [0.7, 1, 0.95, 1.05] }}
        transition={{ duration: 2.6, ease: 'easeOut' }}
      />

      {/* Brasas */}
      {EMBERS.map((p, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: -14,
            left: p.l + '%',
            width: p.s,
            height: p.s,
            borderRadius: '50%',
            background: i % 3 ? '#f77f00' : '#fcbf49',
            boxShadow: '0 0 10px 1px #f77f00',
          }}
          initial={{ y: 0, x: 0, opacity: 0 }}
          animate={{
            y: '-105vh',
            x: [0, p.x, -p.x / 2, p.x],
            opacity: [0, 1, 0.9, 0],
          }}
          transition={{
            duration: p.t + 1.5,
            delay: p.d,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Llama */}
      <div
        style={{
          position: 'relative',
          width: 'clamp(84px, 20vw, 128px)',
          marginBottom: '1.2rem',
        }}
      >
        <motion.div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-30%',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(252,191,73,.55) 0%, rgba(247,127,0,.25) 40%, transparent 70%)',
          }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0.7, 1], scale: [0.4, 1, 0.92, 1] }}
          transition={{ duration: 1.6, delay: 0.1 }}
        />
        <motion.svg
          viewBox="0 0 100 140"
          aria-hidden="true"
          style={{
            position: 'relative',
            display: 'block',
            width: '100%',
            overflow: 'visible',
            transformOrigin: '50% 100%',
          }}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <defs>
            <linearGradient id="fuego-g1" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#8f1d14" />
              <stop offset="45%" stopColor="#d62828" />
              <stop offset="100%" stopColor="#f77f00" />
            </linearGradient>
            <linearGradient id="fuego-g2" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#f77f00" />
              <stop offset="100%" stopColor="#fcbf49" />
            </linearGradient>
          </defs>

          {/* El contorno se dibuja y luego se rellena */}
          <motion.path
            d="M50 4 C58 28 86 44 86 82 C86 112 68 132 50 136 C32 132 14 112 14 82 C14 60 26 52 32 38 C36 52 42 56 46 52 C44 36 46 20 50 4 Z"
            fill="url(#fuego-g1)"
            stroke="#fcbf49"
            strokeWidth="1.5"
            strokeLinejoin="round"
            initial={{ pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: 1 }}
            transition={{
              pathLength: { duration: 0.9, delay: 0.15, ease: 'easeInOut' },
              fillOpacity: { duration: 0.6, delay: 0.8 },
            }}
          />
          {/* Llama interior que parpadea */}
          <motion.path
            d="M50 62 C56 76 70 84 70 102 C70 118 60 128 50 130 C40 128 30 118 30 102 C30 88 40 82 44 72 C46 80 48 82 52 80 C50 74 50 68 50 62 Z"
            fill="url(#fuego-g2)"
            style={{ transformOrigin: '50px 130px' }}
            initial={{ opacity: 0, scaleY: 0.6 }}
            animate={{
              opacity: 1,
              scaleY: [0.6, 1.08, 0.94, 1.05, 1],
              scaleX: [1, 0.96, 1.03, 0.98, 1],
            }}
            transition={{ duration: 1.4, delay: 0.9, ease: 'easeInOut' }}
          />
        </motion.svg>
      </div>

      {/* Nombre: cada letra sube con un desenfoque */}
      <div
        style={{
          display: 'flex',
          gap: 'clamp(.1rem, .8vw, .4rem)',
          overflow: 'hidden',
          padding: '.1em .2em',
        }}
        aria-hidden="true"
      >
        {LETRAS.map((l, i) => (
          <motion.span
            key={i}
            initial={{ y: '90%', opacity: 0, filter: 'blur(10px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            transition={{
              duration: 0.6,
              delay: 0.85 + i * 0.09,
              ease: [0.2, 0.8, 0.2, 1],
            }}
            style={{
              display: 'inline-block',
              fontFamily: "'DM Serif Display', serif",
              fontSize: 'clamp(3.2rem, 15vw, 6.5rem)',
              lineHeight: 1,
              letterSpacing: '.04em',
              color: '#fff4e6',
              textShadow: '0 0 28px rgba(247,127,0,.55)',
            }}
          >
            {l}
          </motion.span>
        ))}
      </div>

      {/* BURGER con líneas a los lados */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.45, duration: 0.5 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '.9rem',
          marginTop: '.2rem',
        }}
        aria-hidden="true"
      >
        <motion.i
          style={{
            display: 'block',
            height: 2,
            width: 'clamp(28px, 8vw, 64px)',
            background: '#f77f00',
            transformOrigin: '100% 50%',
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.45, duration: 0.5 }}
        />
        <span
          style={{
            letterSpacing: '.6em',
            marginRight: '-.6em',
            fontSize: 'clamp(.85rem, 3.2vw, 1.15rem)',
            fontWeight: 600,
            color: '#f77f00',
          }}
        >
          BURGER
        </span>
        <motion.i
          style={{
            display: 'block',
            height: 2,
            width: 'clamp(28px, 8vw, 64px)',
            background: '#f77f00',
            transformOrigin: '0% 50%',
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.45, duration: 0.5 }}
        />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 0.85, y: 0 }}
        transition={{ delay: 1.8, duration: 0.6 }}
        style={{
          marginTop: '1.4rem',
          fontStyle: 'italic',
          fontSize: 'clamp(.95rem, 3.4vw, 1.15rem)',
          color: '#fff4e6',
        }}
      >
        El sabor que te encanta
      </motion.p>

      {/* Línea de brasa que se enciende de punta a punta (sin números) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 4,
          background: 'rgba(255,244,230,.08)',
        }}
      >
        <motion.div
          style={{
            height: '100%',
            transformOrigin: '0% 50%',
            background: 'linear-gradient(90deg, #d62828, #f77f00, #fcbf49)',
            boxShadow: '0 0 14px #f77f00',
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: SD - 0.2, ease: 'easeInOut' }}
        />
      </div>

      <button
        onClick={cerrar}
        style={{
          position: 'absolute',
          right: '1.25rem',
          bottom: '1.5rem',
          background: 'transparent',
          color: '#fff4e6',
          border: '1px solid #fff4e655',
          borderRadius: 99,
          padding: '.4rem 1rem',
          cursor: 'pointer',
          font: 'inherit',
          fontSize: '.85rem',
          opacity: 0.8,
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