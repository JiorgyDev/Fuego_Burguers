import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'

// Chrome avisa que se puede instalar muy temprano: se guarda aquí para usarlo cuando el cliente toque el botón
let guardado = null
if (typeof window !== 'undefined')
 window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  guardado = e
 })

const yaInstalada = () =>
 typeof window !== 'undefined' &&
 (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true)

const esIphone = () =>
 typeof navigator !== 'undefined' &&
 (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1))

export default function InstalarApp({ onClick }) {
 const [evento, setEvento] = useState(guardado),
  [instalada, setInstalada] = useState(yaInstalada),
  [guia, setGuia] = useState(false)

 useEffect(() => {
  const a = e => {
   e.preventDefault()
   guardado = e
   setEvento(e)
  }
  const b = () => {
   guardado = null
   setEvento(null)
   setInstalada(true)
  }
  window.addEventListener('beforeinstallprompt', a)
  window.addEventListener('appinstalled', b)
  return () => {
   window.removeEventListener('beforeinstallprompt', a)
   window.removeEventListener('appinstalled', b)
  }
 }, [])

 const iphone = esIphone()
 if (instalada || (!evento && !iphone)) return null

 const instalar = async () => {
  onClick && onClick()
  if (!evento) return setGuia(true)
  evento.prompt()
  try {
   await evento.userChoice
  } catch {}
  guardado = null // el aviso solo se puede usar una vez
  setEvento(null)
 }

 return (
  <>
   <button className="btn" onClick={instalar}>
    📲 Instalar app
   </button>
   {guia &&
    createPortal(
     <div
      role="dialog"
      aria-modal="true"
      aria-label="Instalar la app"
      onClick={() => setGuia(false)}
      style={{
       position: 'fixed',
       inset: 0,
       zIndex: 160,
       background: 'rgba(20,10,6,.7)',
       display: 'flex',
       alignItems: 'center',
       justifyContent: 'center',
       padding: '1rem',
      }}
     >
      <div
       onClick={e => e.stopPropagation()}
       style={{
        width: 'min(92vw, 380px)',
        background: '#fff8ee',
        color: '#1b1b1b',
        borderRadius: 16,
        padding: '1.3rem',
        display: 'grid',
        gap: '.8rem',
       }}
      >
       <h3 style={{ margin: 0 }}>Instala Fuego en tu iPhone</h3>
       <ol style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '.4rem' }}>
        <li>
         Abre esta página en <b>Safari</b>.
        </li>
        <li>
         Toca el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba).
        </li>
        <li>
         Elige <b>«Añadir a pantalla de inicio»</b>.
        </li>
        <li>
         Toca <b>«Añadir»</b>.
        </li>
       </ol>
       <button className="btn red" onClick={() => setGuia(false)}>
        Entendido
       </button>
      </div>
     </div>,
     document.body
    )}
  </>
 )
}