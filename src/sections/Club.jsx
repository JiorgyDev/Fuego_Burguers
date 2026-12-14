import { useRef, useEffect, useState } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion'
import { Words, Rv, EASE } from '../components/motion'
import clubVideo from '../assets/clubFuego.mp4'
import clubPoster from '../assets/club-poster.jpg'

const mediaStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
}

// Mismo criterio que el hero: se pausa fuera de pantalla y usa la foto si hay
// movimiento reducido o ahorro de datos.
function ClubMedia() {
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

  if (still) return <img src={clubPoster} alt="" style={mediaStyle} />

  return (
    <video
      ref={ref}
      src={clubVideo}
      poster={clubPoster}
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

/* Sección Club Fuego.
   - `user` y `stamps` vienen de App.jsx (datos reales de Firebase).
   - Si no hay sesión, la tarjeta se llena sola al hacer scroll para mostrar cómo funciona.
   - Si hay sesión, muestra los sellos reales y NO usa la animación de demostración.
   - `children` es todo lo demás del Club (saludo, botón de ingreso, canje, pedidos),
     que se queda en App.jsx tal como está. */
export default function Club({ user, stamps = 0, children }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [demo, setDemo] = useState(0)

  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  // Parallax suave del video
  const mediaY = useTransform(p, [0, 1], ['-8%', '8%'])

  // La demostración avanza cuando la tarjeta ya está a la vista
  const { scrollYProgress: pd } = useScroll({
    target: ref,
    offset: ['start 70%', 'center center'],
  })
  useMotionValueEvent(pd, 'change', v => {
    const n = Math.round(Math.min(1, Math.max(0, v)) * 5)
    setDemo(c => (c === n ? c : n))
  })

  const shown = user ? stamps : demo

  return (
    <section
      id="club"
      ref={ref}
      className="club"
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-10% 0',
          y: reduce ? 0 : mediaY,
          opacity: 0.38,
          willChange: 'transform',
        }}
      >
        <ClubMedia />
      </motion.div>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg,var(--teal) 0%,rgba(143,29,20,.55) 40%,var(--teal) 100%)',
        }}
      />

      <div className="wrap" style={{ position: 'relative' }}>
        {/* <Words text="Club Fuego" /> */}
        {/* <Rv>
          <p style={{ maxWidth: '36rem' }}>
            Junta 5 sellos y tu próxima hamburguesa va gratis.
          </p>
        </Rv> */}

        {/* <div
          className="stamps"
          role="img"
          aria-label={
            user
              ? `${stamps} de 5 sellos`
              : 'Ejemplo de cómo se llena la tarjeta de sellos'
          }
          style={{ gap: 'clamp(.5rem, 2vw, 1rem)' }}
        >
          {[0, 1, 2, 3, 4].map(i => (
            <motion.div
              key={i}
              className={'stamp' + (i < shown ? ' on' : '')}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: EASE }}
              style={{
                width: 'clamp(54px, 13vw, 84px)',
                height: 'clamp(54px, 13vw, 84px)',
                fontSize: 'clamp(1.4rem, 4vw, 2.1rem)',
              }}
            >
              <motion.span
                key={i < shown ? 'on' : 'off'}
                initial={i < shown ? { scale: 0.3, rotate: -25 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 12 }}
              >
                {i < shown ? '🍔' : ''}
              </motion.span>
            </motion.div>
          ))}
        </div> */}

        {/* {!user && (
          <p className="note" style={{ color: 'inherit', opacity: 0.75, marginTop: '-.5rem' }}>
            Así se va llenando tu tarjeta con cada visita.
          </p>
        )} */}

        {children}
      </div>
    </section>
  )
}