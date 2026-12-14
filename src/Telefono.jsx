import { useEffect } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from './fb'

export const telValido = t => /^[0-9+ ]{7,15}$/.test(t.trim())

// Campo de teléfono del pedido. Se llena solo si el cliente ya lo registró.
export default function Telefono({ uid, value, onChange }) {
 useEffect(() => {
  if (!uid) return
  getDoc(doc(db, 'users', uid))
   .then(d => {
    const t = d.data()?.telefono
    if (t) onChange(v => v || t)
   })
   .catch(() => {})
 }, [uid, onChange])

 return (
  <label style={{ display: 'block', fontWeight: 600 }}>
   Tu teléfono (para avisarte de tu pedido)
   <input
    className="cart-note"
    type="tel"
    autoComplete="tel"
    maxLength={15}
    placeholder="Ej. 71234567"
    value={value}
    onChange={e => onChange(e.target.value)}
   />
  </label>
 )
}