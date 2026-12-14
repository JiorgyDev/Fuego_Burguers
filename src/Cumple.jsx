import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from './fb'

// Fecha de hoy en Bolivia (AAAA-MM-DD)
export const hoyBO = () =>
 new Date().toLocaleDateString('sv-SE', { timeZone: 'America/La_Paz' })

// ¿Cumple hoy? Los nacidos el 29/02 celebran el 28 en años normales
export const cumpleHoy = cumple => {
 if (!cumple) return false
 const hoy = hoyBO(),
  y = Number(hoy.slice(0, 4)),
  bisiesto = new Date(y, 1, 29).getDate() === 29
 let md = cumple.slice(5)
 if (md === '02-29' && !bisiesto) md = '02-28'
 return md === hoy.slice(5)
}

// CLIENTE: aviso de regalo. El local decide si lo entrega (una vez al año)
export default function Cumple({ uid }) {
 const [cumple, setCumple] = useState(''),
  [regalo, setRegalo] = useState(undefined),
  [nombre, setNombre] = useState(''),
  [ver, setVer] = useState(false)
 const clave = `cumple_${uid}_${hoyBO()}`
 const toca = regalo === null && cumpleHoy(cumple)

 // Notificación de felicitación: sale al abrir la web, hasta que el cliente la cierre
 useEffect(() => {
  setVer(false)
  if (!toca) return
  try {
   if (localStorage.getItem(clave)) return
  } catch {}
  const t = setTimeout(() => {
   setVer(true)
   try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted')
     new Notification('🎂 ¡Feliz cumpleaños!', {
      body: 'Anda a Fuego Burger a reclamar tu regalo.',
     })
   } catch {}
  }, 3000)
  return () => clearTimeout(t)
 }, [toca, clave])

 const cerrar = () => {
  setVer(false)
  try {
   localStorage.setItem(clave, '1')
  } catch {}
 }

 useEffect(() => {
  setCumple('')
  setRegalo(undefined)
  setNombre('')
  const a = onSnapshot(
   doc(db, 'users', uid),
   d => {
    const x = d.data()
    setCumple(x?.cumple || '')
    setNombre((x?.nombres || x?.nombre || '').split(' ')[0])
   },
   () => {}
  )
  const b = onSnapshot(
   doc(db, 'regalos', `${uid}_${hoyBO().slice(0, 4)}`),
   d => setRegalo(d.data() || null),
   () => {}
  )
  return () => {
   a()
   b()
  }
 }, [uid])

 // Si el local no lo aprobó, simplemente no se muestra nada
 if (regalo === undefined || !cumpleHoy(cumple) || regalo?.estado === 'no_aplica')
  return null

 return (
  <>
  {ver &&
   createPortal(
    <div
     role="alert"
     style={{
      position: 'fixed',
      top: '5.5rem',
      left: '4vw',
      right: '4vw',
      maxWidth: 420,
      margin: '0 auto',
      zIndex: 150,
      background: '#d62828',
      color: '#fff',
      borderRadius: '1rem',
      padding: '1.2rem',
      textAlign: 'center',
      boxShadow: '0 12px 32px rgba(0,0,0,.35)',
     }}
    >
     <div style={{ fontSize: '2.5rem' }} aria-hidden="true">🎂🎉</div>
     <b style={{ display: 'block', fontSize: '1.25rem' }}>
      ¡Feliz cumpleaños{nombre && `, ${nombre}`}!
     </b>
     <p>Anda a Fuego Burger a reclamar tu regalo. No olvides tu carnet.</p>
     <button className="btn" style={{ background: '#fff', color: '#d62828' }} onClick={cerrar}>
      ¡Genial!
     </button>
    </div>,
    document.body
   )}
  <div
   style={{
    width: '100%',
    border: '2px dashed currentColor',
    borderRadius: 14,
    padding: '1rem',
   }}
  >
   <b>🎂 ¡Feliz cumpleaños!</b>
   <p style={{ margin: '.4rem 0 0' }}>
    {regalo
     ? '¡Disfruta tu regalo! 🎉'
     : 'Tenemos un detalle para ti. Pasa hoy por el local con tu carnet.'}
   </p>
  </div>
  </>
 )
}