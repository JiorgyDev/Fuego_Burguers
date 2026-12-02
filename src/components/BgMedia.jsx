import { useRef, useEffect } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

const base = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
}

/* Video de fondo reutilizable (Hero, Club, etc.).
   - Se pausa cuando sale de pantalla para no gastar batería ni datos.
   - Muestra solo la foto (`poster`) si el usuario pidió menos movimiento
     o tiene activado el ahorro de datos.
   Debe ir dentro de un contenedor con position: relative/absolute. */
export default function BgMedia({ src, poster, style }) {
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

  if (still) return <img src={poster} alt="" style={{ ...base, ...style }} />

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      style={{ ...base, ...style }}
    />
  )
}