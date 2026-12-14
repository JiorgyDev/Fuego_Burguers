import { useRef, useEffect } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useReducedMotion,
} from 'framer-motion'
import { SD } from '../Splash'
import { Weave, Typewriter, EASE } from '../components/motion'
import heroVideo from '../assets/heroFuego.mp4'
// import heroPoster from '../assets/hero-poster.jpg'

const mediaStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
}

// Video de fondo. Se pausa fuera de pantalla y se cambia por la foto si el
// usuario pidió menos movimiento o activó el ahorro de datos.
function HeroMedia() {
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduce = useReducedMotion()
  const saveData =
    typeof navigator !== 'undefined' && navigator.connection?.saveData
  const still = reduce || saveData

  useEffect(() => {
    const v = ref.current
    if (!v || still) return
    if (inView) v.play().catch(() => {})
    else v.pause()
  }, [inView, still])

  // if (still) return <img src={heroPoster} alt="" style={mediaStyle} />

  return (
    <video
      ref={ref}
      src={heroVideo}
      // poster={heroPoster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      style={mediaStyle}
    />
  )
}

export default function Hero() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  // El video baja más lento que la página y se acerca un poco; el texto sube y se desvanece.
  const mediaY = useTransform(p, [0, 1], ['0%', '16%'])
  const mediaScale = useTransform(p, [0, 1], [1, 1.12])
  const textY = useTransform(p, [0, 1], [0, -110])
  const textOpacity = useTransform(p, [0, 0.55], [1, 0])
  const glowY = useTransform(p, [0, 1], [0, 220])

  const words = 'Fuego Hamburguesas'.split(' ')

  return (
    <header
      ref={ref}
      className="hero"
      style={{
        minHeight: '92svh',
        display: 'flex',
        flexDirection: 'column',
        padding: 'clamp(5rem, 12vh, 6rem) 0 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* capa de video con parallax; es más alta que el hero para no dejar huecos */}
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-12% 0',
          y: reduce ? 0 : mediaY,
          scale: reduce ? 1 : mediaScale,
          willChange: 'transform',
        }}
      >
        <HeroMedia />
      </motion.div>

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg,rgba(20,8,4,.6) 0%,rgba(20,8,4,.35) 45%,rgba(20,8,4,.92) 100%)',
        }}
      />
      <motion.div className="glow" style={{ y: reduce ? 0 : glowY }} />

      <motion.div
        className="wrap"
        style={{
          y: reduce ? 0 : textY,
          opacity: reduce ? 1 : textOpacity,
          width: '100%',
          marginTop: 'auto',
          marginBottom: 'auto',
          position: 'relative',
        }}
      >
        <h1>
          {words.map((w, i) => (
            <span key={i}>
              <motion.span
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{
                  delay: SD + 0.15 + i * 0.18,
                  duration: 0.8,
                  ease: EASE,
                }}
              >
                {w}
              </motion.span>
            </span>
          ))}
        </h1>

        <p style={{ minHeight: '3.2em' }}>
          <Typewriter
            text="Carne jugosa, pan fresco y salsas de la casa. Hecho al momento."
            delay={SD + 0.9}
          />
        </p>

        <motion.div
          className="row"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: SD + 1.1 }}
        >
          <a href="#menu">
            <button className="btn">Ver el menú</button>
          </a>
          <a href="#club">
            <button className="btn alt">Unirme al Club</button>
          </a>
        </motion.div>

        {/* indicador de scroll: una línea que se llena sola y se repite */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.75 }}
          transition={{ delay: SD + 1.4 }}
          style={{
            marginTop: '2.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '.75rem',
            fontSize: '.9rem',
          }}
        >
          <span
            style={{
              position: 'relative',
              width: 2,
              height: 44,
              background: '#fff4e633',
              overflow: 'hidden',
              borderRadius: 2,
            }}
          >
            <motion.span
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: '45%',
                background: 'var(--gold)',
              }}
              animate={{ y: ['-100%', '230%'] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </span>
          Desliza para ver más
        </motion.div>
      </motion.div>

      <div style={{ marginTop: '2rem' }}>
        <Weave />
      </div>
    </header>
  )
}