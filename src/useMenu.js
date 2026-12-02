import { useState, useEffect } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from './fb'
import { PRODUCTS, CATS } from './data'

// Un producto está agotado si el propietario lo marcó, o si lleva control de cantidad y ya no quedan.
// stock: número = unidades disponibles · null o ausente = sin control de cantidad.
export const agotado = p =>
 !!p.out || (typeof p.stock === 'number' && p.stock <= 0)

// Menú en tiempo real desde Firestore (colección "menu").
// Se usa data.js (live: false) cuando:
//  - el propietario todavía no cargó el menú,
//  - falla la lectura, o
//  - Firestore tiene un menú VIEJO: algún producto con una categoría que ya no existe en data.js
//    (por ejemplo los de la cafetería). Así nunca se ve un menú vacío o mezclado.
// Para guardar el menú nuevo en Firestore: Panel → Menú y stock → botón de cargar/reemplazar.
export default function useMenu() {
 const [st, setSt] = useState({ list: PRODUCTS, live: false, err: '' })

 useEffect(
  () =>
   onSnapshot(
    collection(db, 'menu'),
    s => {
     const docs = s.docs.map(d => d.data())
     const viejo = docs.some(p => !CATS.includes(p.cat))
     if (!docs.length || viejo) {
      setSt({ list: PRODUCTS, live: false, err: '' })
      return
     }
     setSt({
      list: docs.sort((a, b) => a.id - b.id),
      live: true,
      err: '',
     })
    },
    e => setSt({ list: PRODUCTS, live: false, err: e.code || e.message })
   ),
  []
 )

 return st
}