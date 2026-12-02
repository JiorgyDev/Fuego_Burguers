import { useState, useEffect } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from './fb'
import { pedirCanje } from './Stamps'

// Botón del cliente: genera un código de 10 minutos que el personal valida en caja.
export default function Reclamar({ rec, sess, say }) {
 const [code, setCode] = useState(''),
  [exp, setExp] = useState(0),
  [left, setLeft] = useState(0),
  [busy, setBusy] = useState(false)

 // Cuando el personal valida el código, el documento queda "used" y se avisa al cliente
 useEffect(() => {
  if (!code) return
  return onSnapshot(
   doc(db, 'claims', code),
   s => {
    if (s.exists() && s.data().used) {
     say('¡Hamburguesa gratis canjeada! Disfrútala 🍔')
     setCode('')
    }
   },
   () => {}
  )
 }, [code])

 useEffect(() => {
  if (!code) return
  const t = () => setLeft(Math.max(0, Math.round((exp - Date.now()) / 1000)))
  t()
  const i = setInterval(t, 1000)
  return () => clearInterval(i)
 }, [code, exp])

 if (rec.disponibles < 1) return null

 const pedir = async () => {
  setBusy(true)
  try {
   const r = await pedirCanje(sess.uid, sess.name)
   setCode(r.code)
   setExp(r.exp)
  } catch (e) {
   say('No se pudo generar el código. Intenta de nuevo.')
  }
  setBusy(false)
 }

 return (
  <div style={{ width: '100%' }}>
   <p>
    <b>
     ¡Tienes {rec.disponibles}{' '}
     {rec.disponibles === 1 ? 'hamburguesa gratis' : 'hamburguesas gratis'}!
    </b>
   </p>
   {!code || !left ? (
    <button className="btn red" disabled={busy} onClick={pedir}>
     {busy ? 'Generando…' : 'Reclamar hamburguesa gratis'}
    </button>
   ) : (
    <div>
     <div
      style={{
       fontSize: '2rem',
       letterSpacing: '.25em',
       fontWeight: 700,
      }}
     >
      {code}
     </div>
     <p className="note">
      Muéstrale este código al personal en caja. Vence en{' '}
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}.
     </p>
    </div>
   )}
  </div>
 )
}