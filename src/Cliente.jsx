import { useState, useEffect } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from './fb'

// Nombre completo y teléfono del cliente de un pedido web
export default function Cliente({ o }) {
 const [u, setU] = useState(null)

 useEffect(() => {
  if (!o.uid) return
  let vivo = true
  getDoc(doc(db, 'users', o.uid))
   .then(d => vivo && setU(d.data() || null))
   .catch(() => {})
  return () => {
   vivo = false
  }
 }, [o.uid])

 const tel = o.tel || u?.telefono

 return (
  <>
   <b>{u?.nombre || o.who}</b>
   {' · '}
   {tel ? <b>📞 {tel}</b> : 'sin teléfono'}
  </>
 )
}