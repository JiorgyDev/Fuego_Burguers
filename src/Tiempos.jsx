import { useState, useEffect } from 'react'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from './fb'

// Minutos estimados de cada paso (los edita el propietario en el panel)
export const DEF = { recibido: 5, aceptado: 5, preparando: 5 }
export const PASOS_T = [
 ['recibido', 'Recibimos tu pedido'],
 ['aceptado', 'Aceptamos tu pedido'],
 ['preparando', 'Estamos preparando'],
]

export function useTiempos() {
 const [t, setT] = useState(DEF)

 useEffect(
  () =>
   onSnapshot(
    doc(db, 'config', 'tiempos'),
    d => setT({ ...DEF, ...(d.data() || {}) }),
    () => setT(DEF)
   ),
  []
 )

 return t
}

// PROPIETARIO: cambia los minutos que ve el cliente en «Mis pedidos»
export function TiemposPanel() {
 const actual = useTiempos(),
  [v, setV] = useState({}),
  [msg, setMsg] = useState('')

 useEffect(
  () => setV(Object.fromEntries(Object.entries(actual).map(([k, x]) => [k, String(x)]))),
  [actual]
 )

 const guardar = async () => {
  const data = {}
  for (const [k] of PASOS_T) {
   const n = Math.round(Number(v[k]))
   if (!(n >= 0 && n <= 180)) return setMsg('Usa minutos entre 0 y 180.')
   data[k] = n
  }
  try {
   await setDoc(doc(db, 'config', 'tiempos'), data)
   setMsg('Guardado ✓')
  } catch (e) {
   setMsg('No se pudo guardar: ' + (e.code || e.message))
  }
 }

 return (
  <div className="p-card" style={{ marginBottom: '1.25rem' }}>
   <h3>⏱ Tiempos estimados del pedido</h3>
   <p className="p-note" style={{ marginBottom: '.8rem' }}>
    Minutos aproximados de cada paso. Los ve el cliente en «Mis pedidos».
   </p>
   {PASOS_T.map(([k, l]) => (
    <div key={k} className="p-row">
     <span>{l}</span>
     <span>
      <input
       type="number"
       min="0"
       max="180"
       style={{ width: '5rem' }}
       aria-label={'Minutos: ' + l}
       value={v[k] ?? ''}
       onChange={e => setV(s => ({ ...s, [k]: e.target.value }))}
      />{' '}
      min
     </span>
    </div>
   ))}
   <button className="btn red" style={{ marginTop: '.8rem' }} onClick={guardar}>
    Guardar tiempos
   </button>
   {msg && (
    <p className="p-note" role="status" style={{ marginTop: '.6rem' }}>
     {msg}
    </p>
   )}
  </div>
 )
}