import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { Words, EASE } from '../components/motion'

// Un estilo por tarjeta, todo dentro de la paleta Fuego. Se repite si hay más promos.
const ESTILOS = [
  { bg: 'var(--red)', fg: 'var(--bone)', e: '🔥' },
  { bg: 'var(--gold)', fg: 'var(--coffee)', e: '🍔' },
  { bg: 'var(--coffee)', fg: 'var(--bone)', e: '🍟' },
  { bg: 'var(--teal)', fg: 'var(--bone)', e: '🥤' },
]

/* Cada tarjeta se queda fija arriba y la siguiente la va cubriendo.
   Mientras tanto, las que quedan atrás se encogen un poco. */
function Tarjeta({ promo, i, n, prog, reduce }) {
  const s = ESTILOS[i % ESTILOS.length]
  const fin = 1 - (n - 1 - i) * 0.05
  const scale = useTransform(prog, [i / n, 1], [1, fin])

  return (
    <div
      style={{
        position: 'sticky',
        top: `calc(5rem + ${i * 14}px)`,
        marginBottom: '2.5rem',
      }}
    >
      <motion.article
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, ease: EASE }}
        style={{
          scale: reduce ? 1 : scale,
          transformOrigin: '50% 0',
          background: s.bg,
          color: s.fg,
          borderRadius: '1.5rem',
          padding: 'clamp(1.5rem, 5vw, 3rem)',
          minHeight: 'min(46svh, 21rem)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '1rem',
          boxShadow: '0 -12px 40px #0000002e',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '-0.5rem',
            bottom: '-1.5rem',
            fontSize: 'clamp(7rem, 22vw, 11rem)',
            lineHeight: 1,
            opacity: 0.22,
            pointerEvents: 'none',
          }}
        >
          {s.e}
        </span>

        <h3
          style={{
            color: 'inherit',
            fontSize: 'clamp(1.8rem, 5.5vw, 3rem)',
            maxWidth: '20ch',
            position: 'relative',
          }}
        >
          {promo.t}
        </h3>
        <p
          style={{
            maxWidth: '32rem',
            fontSize: 'clamp(1rem, 2.4vw, 1.15rem)',
            opacity: 0.92,
            position: 'relative',
          }}
        >
          {promo.d}
        </p>
        <motion.a
          href="#menu"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            alignSelf: 'flex-start',
            background: 'var(--bone)',
            color: 'var(--coffee)',
            padding: '.65rem 1.3rem',
            borderRadius: 999,
            fontWeight: 600,
            position: 'relative',
          }}
        >
          Ver el menú
        </motion.a>
      </motion.article>
    </div>
  )
}

/* Recibe PROMOS desde App.jsx (o impórtalo aquí de ../data si prefieres). */
export default function Promos({ promos }) {
  const list = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: prog } = useScroll({
    target: list,
    offset: ['start 70%', 'end end'],
  })

  return (
    <section id="promos">
      <div className="wrap">
        <Words text="Promociones y novedades" />
        <div ref={list} style={{ paddingBottom: '12vh' }}>
          {promos.map((p, i) => (
            <Tarjeta
              key={p.t}
              promo={p}
              i={i}
              n={promos.length}
              prog={prog}
              reduce={reduce}
            />
          ))}
        </div>
      </div>
    </section>
  )
}