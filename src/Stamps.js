import { useState, useEffect } from 'react'
import {
 doc,
 getDoc,
 getDocs,
 setDoc,
 writeBatch,
 serverTimestamp,
 Timestamp,
 collection,
 query,
 where,
 onSnapshot,
} from 'firebase/firestore'
import { auth, db } from './fb'

// Valida un código (escrito o leído del QR) y acredita 1 sello. Un código sirve una sola vez.
export async function redeem(raw) {
 const code = (raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
 if (!code) throw new Error('Escribe el código.')
 const ref = doc(db, 'codes', code),
  snap = await getDoc(ref)
 if (!snap.exists()) throw new Error('Código no válido.')
 const d = snap.data()
 if (d.used) throw new Error('Este código ya fue usado.')
 if (d.exp.toMillis() < Date.now()) throw new Error('Este código expiró.')
 const uid = auth.currentUser.uid,
  b = writeBatch(db)
 b.update(ref, { used: true, usedBy: uid, usedAt: serverTimestamp() })
 b.set(doc(db, 'stamps', code), { uid, code, ts: serverTimestamp() })
 await b.commit()
}

export const MOTIVO = 'Club Fuego: 5 sellos acumulados'

// CLIENTE: pide un código de canje (válido 10 minutos). No da nada por sí solo:
// el personal lo valida y comprueba en Firestore que de verdad tenga una recompensa disponible.
export async function pedirCanje(uid, nombre) {
 const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
  r = crypto.getRandomValues(new Uint8Array(6)),
  code = [...r].map(x => A[x % A.length]).join(''),
  exp = Date.now() + 600000
 await setDoc(doc(db, 'claims', code), {
  code,
  uid,
  nombre,
  used: false,
  exp: Timestamp.fromMillis(exp),
  ts: serverTimestamp(),
 })
 return { code, exp }
}

// PERSONAL: valida el código del cliente y registra el canje con su motivo.
// Recompensas ganadas = floor(sellos / 5). Disponibles = ganadas - canjes ya hechos.
// El id "uid_n" hace que dos empleados no puedan entregar la misma recompensa dos veces.
export async function validarCanje(raw, producto, staffEmail) {
 const code = (raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
 if (!code) throw new Error('Escribe el código del cliente.')
 const ref = doc(db, 'claims', code),
  snap = await getDoc(ref)
 if (!snap.exists()) throw new Error('Código no válido.')
 const c = snap.data()
 if (c.used) throw new Error('Este código ya fue usado.')
 if (c.exp.toMillis() < Date.now()) throw new Error('Este código expiró.')
 const [st, cj] = await Promise.all([
  getDocs(query(collection(db, 'stamps'), where('uid', '==', c.uid))),
  getDocs(query(collection(db, 'canjes'), where('uid', '==', c.uid))),
 ])
 if (st.size < 5)
  throw new Error(`${c.nombre} no tiene una hamburguesa gratis disponible.`)
 const n = cj.size + 1,
  b = writeBatch(db)
 // Se gastan los 5 sellos más antiguos del cliente; el registro queda en "canjes"
 const ms = d => d.data().ts?.toMillis?.() || 0
 ;[...st.docs]
  .sort((x, y) => ms(x) - ms(y))
  .slice(0, 5)
  .forEach(d => b.delete(d.ref))
 b.update(ref, { used: true, usedBy: staffEmail, usedAt: serverTimestamp() })
 b.set(doc(db, 'canjes', `${c.uid}_${n}`), {
  uid: c.uid,
  nombre: c.nombre,
  n,
  producto,
  motivo: MOTIVO,
  sellos: 5,
  code,
  by: staffEmail,
  ts: serverTimestamp(),
 })
 // También queda en la comanda general, con total 0 y la descripción de que fue un regalo
 b.set(doc(db, 'comandas', `canje-${c.uid}_${n}`), {
  mesa: 'Regalo Club',
  fecha: new Date().toLocaleDateString('sv-SE'),
  items: [
   {
    cant: 1,
    desc: `${producto} 🎁 REGALO Club Fuego (5 sellos · ${c.nombre})`,
    pu: 0,
    importe: 0,
   },
  ],
  total: 0,
  estado: 'pagado',
  pago: 'Regalo Club',
  origen: 'canje',
  motivo: MOTIVO,
  cliente: c.nombre,
  by: staffEmail,
  ts: serverTimestamp(),
  pagadoAt: serverTimestamp(),
 })
 await b.commit()
 return { nombre: c.nombre, producto }
}

// CLIENTE: sellos, recompensas ganadas, canjeadas y disponibles, en tiempo real.
export function useRecompensas(uid) {
 const [s, setS] = useState(0),
  [c, setC] = useState(0)

 useEffect(() => {
  if (!uid) {
   setS(0)
   setC(0)
   return
  }
  const u1 = onSnapshot(
   query(collection(db, 'stamps'), where('uid', '==', uid)),
   x => setS(x.size),
   () => setS(0)
  )
  const u2 = onSnapshot(
   query(collection(db, 'canjes'), where('uid', '==', uid)),
   x => setC(x.size),
   () => setC(0)
  )
  return () => {
   u1()
   u2()
  }
 }, [uid])

 return {
  sellos: s,
  canjeadas: c,
  disponibles: Math.floor(s / 5),
 }
}