import { useState, useEffect } from 'react'
import {
 collection,
 query,
 where,
 onSnapshot,
 doc,
 writeBatch,
 serverTimestamp,
} from 'firebase/firestore'
import { db } from './fb'
import useMenu, { agotado } from './useMenu'
import { hoyBO, cumpleHoy } from './Cumple'

// PERSONAL: clientes que cumplen hoy. Se revisa el carnet antes de entregar
export default function RegalosCumple({ email }) {
 const { list: menu } = useMenu(),
  [clientes, setClientes] = useState([]),
  [dados, setDados] = useState({}),
  [elegido, setElegido] = useState({}),
  [msg, setMsg] = useState('')
 const year = Number(hoyBO().slice(0, 4))

 useEffect(() => {
  const error = e => setMsg('No se pudo leer: ' + e.code)
  const a = onSnapshot(
   query(collection(db, 'users'), where('rol', '==', 'cliente')),
   s => setClientes(s.docs.map(d => ({ id: d.id, ...d.data() }))),
   error
  )
  const b = onSnapshot(
   query(collection(db, 'regalos'), where('year', '==', year)),
   s => setDados(Object.fromEntries(s.docs.map(d => [d.data().uid, d.data()]))),
   error
  )
  return () => {
   a()
   b()
  }
 }, [year])

 const resolver = async (c, estado) => {
  const producto = elegido[c.id] || ''
  if (estado === 'entregado' && !producto) return setMsg('Elige primero el regalo.')
  const pregunta =
   estado === 'entregado'
    ? `¿Revisaste el carnet de ${c.nombre}? Se entregará: ${producto}`
    : `¿Marcar que a ${c.nombre} no le corresponde el regalo?`
  if (!window.confirm(pregunta)) return
  setMsg('')
  try {
   const id = `${c.id}_${year}`,
    b = writeBatch(db)
   b.set(doc(db, 'regalos', id), {
    uid: c.id,
    nombre: c.nombre,
    year,
    estado,
    producto: estado === 'entregado' ? producto : '',
    by: email,
    ts: serverTimestamp(),
   })
   // El regalo queda en las comandas con total 0
   if (estado === 'entregado')
    b.set(doc(db, 'comandas', 'cumple-' + id), {
     mesa: 'Regalo Cumple',
     fecha: hoyBO(),
     items: [{ cant: 1, desc: `${producto} 🎂 ${c.nombre}`, pu: 0, importe: 0 }],
     total: 0,
     estado: 'pagado',
     pago: 'Regalo Cumple',
     origen: 'canje',
     by: email,
     ts: serverTimestamp(),
    })
   await b.commit()
  } catch (e) {
   setMsg('No se pudo guardar: ' + (e.code || e.message))
  }
 }

 const hoy = clientes.filter(c => c.activo !== false && cumpleHoy(c.cumple))

 return (
  <div className="p-card" style={{ marginBottom: '1.25rem' }}>
   <h3>🎂 Cumpleaños de hoy</h3>
   {!hoy.length && <p className="p-note">Hoy nadie cumple años.</p>}
   {hoy.map(c => {
    const r = dados[c.id],
     nueva = c.creado?.toDate &&
      Date.now() - c.creado.toDate().getTime() < 7 * 864e5
    return (
     <div key={c.id} className="p-row" style={{ flexWrap: 'wrap', gap: '.6rem' }}>
      <span>
       <b>{c.nombre}</b>
       <br />
       <small>
        Nació: {c.cumple.split('-').reverse().join('/')}
        {c.telefono && ` · 📞 ${c.telefono}`}
       </small>
       {nueva && !r && (
        <small style={{ display: 'block' }}>
         ⚠ Cuenta creada hace menos de 7 días
        </small>
       )}
      </span>
      {r ? (
       <span className={'p-badge' + (r.estado === 'entregado' ? ' ok' : '')}>
        {r.estado === 'entregado' ? `Entregado: ${r.producto}` : 'No corresponde'}
       </span>
      ) : (
       <span style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
        <select
         aria-label={'Regalo para ' + c.nombre}
         value={elegido[c.id] || ''}
         onChange={e => setElegido(s => ({ ...s, [c.id]: e.target.value }))}
        >
         <option value="">Elegir regalo…</option>
         {menu.filter(p => !agotado(p)).map(p => (
          <option key={p.id} value={p.name}>
           {p.name}
          </option>
         ))}
        </select>
        <button className="btn red" onClick={() => resolver(c, 'entregado')}>
         Entregar regalo
        </button>
        <button className="btn alt" onClick={() => resolver(c, 'no_aplica')}>
         No corresponde
        </button>
       </span>
      )}
     </div>
    )
   })}
   {msg && <p className="p-note" role="status">{msg}</p>}
  </div>
 )
}