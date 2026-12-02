import { useEffect } from 'react'
import { useReducedMotion } from 'framer-motion'

// Color de fondo de la página según la sección activa.
// Solo se nota en las secciones sin fondo propio (menú, promos, contacto):
// las demás (historia, club) ya traen su color y lo tapan.
const FONDOS = {
  nosotros: '#1c1210',
  menu: '#fff4e6',
  promos: '#ffe2c4',
  club: '#8f1d14',
  contacto: '#fff4e6',
}
const BASE = '#fff4e6' // fondo cuando estás en el hero o no hay sección activa

/* `active` viene de useActiveSection (App.jsx). Usa solo CSS transition:
   un único cambio de color, sin animar nada en cada frame. */
export default function ColorFlow({ active, colors = FONDOS }) {
  const reduce = useReducedMotion()

  useEffect(() => {
    const b = document.body
    b.style.transition = reduce ? 'none' : 'background-color .9s ease'
    return () => {
      b.style.transition = ''
      b.style.backgroundColor = ''
    }
  }, [reduce])

  useEffect(() => {
    document.body.style.backgroundColor = colors[active] || BASE
  }, [active, colors])

  return null
}