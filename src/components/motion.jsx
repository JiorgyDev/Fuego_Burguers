import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { SD } from '../Splash'

export const EASE = [0.2, 0.8, 0.2, 1]

// Colores de la trama (la franja de colores del hero y del footer)
const COLORS = [
  '#d62828', '#f77f00', '#fcbf49', '#1b1b1b', '#d62828',
  '#f77f00', '#fcbf49', '#1b1b1b', '#d62828', '#f77f00',
]

/** Franja de colores. `sm` = versión delgada (footer). `delay` = espera antes de animar. */
export const Weave = ({ sm, delay = SD + 0.4 }) => (
  <div className={'weave' + (sm ? ' sm' : '')} aria-hidden="true">
    {COLORS.map((c, i) => (
      <motion.i
        key={i}
        style={{ background: c }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: delay + i * 0.07, duration: 0.5, ease: 'easeOut' }}
      />
    ))}
  </div>
)

/** Aparece al entrar en pantalla. MotionConfig ya quita el desplazamiento si el usuario pide menos movimiento. */
export const Rv = ({ children, x = 0, y = 40, d = 0, once = true }) => (
  <motion.div
    initial={{ opacity: 0, x, y }}
    whileInView={{ opacity: 1, x: 0, y: 0 }}
    viewport={{ once, margin: '-80px' }}
    transition={{ duration: 0.8, delay: d, ease: EASE }}
  >
    {children}
  </motion.div>
)

/** Título que sube palabra por palabra cuando entra en pantalla. */
export function Words({
  text,
  as: Tag = 'h2',
  className,
  style,
  delay = 0,
  stagger = 0.07,
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const words = text.split(' ')

  return (
    <Tag ref={ref} className={className} style={style} aria-label={text}>
      {words.map((w, i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{
            display: 'inline-block',
            overflow: 'hidden',
            verticalAlign: 'bottom',
            paddingBottom: '.1em',
          }}
        >
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ y: '110%' }}
            animate={inView ? { y: 0 } : { y: '110%' }}
            transition={{ duration: 0.7, delay: delay + i * stagger, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

/** Efecto de escritura. Con movimiento reducido muestra el texto completo de una vez. */
export function Typewriter({ text, speed = 38, delay = 0, className, style }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [n, setN] = useState(0)

  useEffect(() => {
    if (reduce) return setN(text.length)
    if (!inView) return
    let i = 0
    let id
    const t = setTimeout(() => {
      id = setInterval(() => {
        i += 1
        setN(i)
        if (i >= text.length) clearInterval(id)
      }, speed)
    }, delay * 1000)
    return () => {
      clearTimeout(t)
      clearInterval(id)
    }
  }, [inView, reduce, text, speed, delay])

  const typing = !reduce && n < text.length

  return (
    <span
      ref={ref}
      className={className}
      style={{ position: 'relative', display: 'inline-block', ...style }}
      aria-label={text}
    >
      {/* texto fantasma: reserva el espacio para que nada salte mientras se escribe */}
      <span aria-hidden="true" style={{ visibility: 'hidden' }}>
        {text}
      </span>
      <span aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
        {text.slice(0, n)}
        {typing && (
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.9, repeat: Infinity }}
            style={{ marginLeft: 2 }}
          >
            |
          </motion.span>
        )}
      </span>
    </span>
  )
}