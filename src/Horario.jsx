import { useState, useEffect } from 'react'
import { doc, onSnapshot, getDoc, setDoc } from 'firebase/firestore'
import { db } from './fb'

const DIAS = [
 ['lun', 'Lunes'],
 ['mar', 'Martes'],
 ['mie', 'Miércoles'],
 ['jue', 'Jueves'],
 ['vie', 'Viernes'],
 ['sab', 'Sábado'],
 ['dom', 'Domingo'],
]
const ORDEN = DIAS.map(([k]) => k)
const NOMBRE = Object.fromEntries(DIAS)
const EN = { Mon: 'lun', Tue: 'mar', Wed: 'mie', Thu: 'jue', Fri: 'vie', Sat: 'sab', Sun: 'dom' }

// Día y hora actuales en Bolivia (no los del celular del cliente)
const ahora = () => {
 const p = Object.fromEntries(
  new Intl.DateTimeFormat('en-US', {
   timeZone: 'America/La_Paz',
   weekday: 'short',
   hour: '2-digit',
   minute: '2-digit',
   hourCycle: 'h23',
  })
   .formatToParts(new Date())
   .map(x => [x.type, x.value])
 )
 return { dia: EN[p.weekday], min: Number(p.hour) * 60 + Number(p.minute) }
}

const mins = t => {
 const [h, m] = (t || '').split(':').map(Number)
 return h * 60 + m
}
const sirve = d => !!(d && d.abierto && d.desde && d.hasta)

// ¿Está abierto ahora? Sin horario guardado, el local se considera siempre abierto.
function estado(h, now) {
 if (!h) return { abierto: true }
 if (h.manual === 'cerrado')
  return { abierto: false, mensaje: 'Estamos cerrados por el momento. ¡Vuelve pronto!' }
 if (h.manual === 'abierto') return { abierto: true }

 const i = ORDEN.indexOf(now.dia),
  hoy = h.dias?.[now.dia],
  ayer = h.dias?.[ORDEN[(i + 6) % 7]]

 // Horario de ayer que se pasa de medianoche (ej. 18:00 a 01:00)
 if (sirve(ayer) && mins(ayer.hasta) <= mins(ayer.desde) && now.min < mins(ayer.hasta))
  return { abierto: true }
 if (sirve(hoy)) {
  const d = mins(hoy.desde),
   f = mins(hoy.hasta)
  if (f > d ? now.min >= d && now.min < f : now.min >= d) return { abierto: true }
  if (now.min < d)
   return { abierto: false, mensaje: `Estamos cerrados. Abrimos hoy a las ${hoy.desde}.` }
 }
 for (let k = 1; k <= 7; k++) {
  const dia = ORDEN[(i + k) % 7],
   d = h.dias?.[dia]
  if (sirve(d))
   return {
    abierto: false,
    mensaje:
     k === 1
      ? `Estamos cerrados. Abrimos mañana (${NOMBRE[dia]}) a las ${d.desde}.`
      : `Estamos cerrados. Abrimos el ${NOMBRE[dia]} a las ${d.desde}.`,
   }
 }
 return { abierto: false, mensaje: 'Estamos cerrados por el momento.' }
}

// CLIENTE: { abierto, mensaje } en tiempo real
export function useHorario() {
 const [h, setH] = useState(null),
  [now, setNow] = useState(ahora)

 useEffect(
  () =>
   onSnapshot(
    doc(db, 'config', 'horario'),
    d => setH(d.exists() ? d.data() : null),
    () => setH(null)
   ),
  []
 )
 useEffect(() => {
  const i = setInterval(() => setNow(ahora()), 30000)
  return () => clearInterval(i)
 }, [])

 return estado(h, now)
}

// Aviso de local cerrado. fijo = franja abajo de la pantalla; si no, va dentro del carrito.
export function AvisoHorario({ h, fijo }) {
 if (h.abierto) return null
 return (
  <p
   role="status"
   style={
    fijo
     ? {
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 90,
        margin: 0,
        padding: '.7rem 1rem calc(.7rem + env(safe-area-inset-bottom, 0px))',
        background: '#1b1b1b',
        color: '#fff',
        textAlign: 'center',
        fontSize: '.95rem',
       }
     : {
        margin: 0,
        padding: '.7rem .9rem',
        borderRadius: 12,
        background: '#d62828',
        color: '#fff',
        fontWeight: 600,
       }
   }
  >
   🔒 {h.mensaje}
  </p>
 )
}

const BASE = Object.fromEntries(
 ORDEN.map(k => [k, { abierto: true, desde: '18:00', hasta: '23:00' }])
)

// PROPIETARIO: horario de atención y botón de cerrar/abrir ahora
export function HorarioPanel() {
 const [f, setF] = useState({ manual: 'auto', dias: BASE }),
  [msg, setMsg] = useState('')

 useEffect(() => {
  getDoc(doc(db, 'config', 'horario'))
   .then(d => d.exists() && setF({ manual: 'auto', ...d.data(), dias: { ...BASE, ...d.data().dias } }))
   .catch(() => {})
 }, [])

 const dia = (k, x) => setF(s => ({ ...s, dias: { ...s.dias, [k]: { ...s.dias[k], ...x } } }))

 const guardar = async () => {
  for (const [k, n] of DIAS) {
   const d = f.dias[k]
   if (d.abierto && (!d.desde || !d.hasta)) return setMsg(`Completa la hora del ${n}.`)
  }
  try {
   await setDoc(doc(db, 'config', 'horario'), f)
   setMsg('Guardado ✓')
  } catch (e) {
   setMsg('No se pudo guardar: ' + (e.code || e.message))
  }
 }

 return (
  <div className="p-card" style={{ marginBottom: '1.25rem' }}>
   <h3>🕒 Horario de atención</h3>
   <p className="p-note" style={{ marginBottom: '.8rem' }}>
    Fuera de horario la web no deja enviar pedidos. Hora de Bolivia. Puedes poner un horario
    que termine pasada la medianoche (ej. 18:00 a 01:00).
   </p>
   <label className="p-note" style={{ display: 'grid', gap: '.3rem', marginBottom: '.8rem' }}>
    Estado del local
    <select value={f.manual} onChange={e => setF(s => ({ ...s, manual: e.target.value }))}>
     <option value="auto">Automático según el horario</option>
     <option value="cerrado">Cerrar ahora (no recibir pedidos)</option>
     <option value="abierto">Abrir ahora (ignorar el horario)</option>
    </select>
   </label>
   {DIAS.map(([k, n]) => {
    const d = f.dias[k]
    return (
     <div key={k} className="p-row" style={{ flexWrap: 'wrap', gap: '.6rem' }}>
      <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
       <input
        type="checkbox"
        checked={d.abierto}
        onChange={e => dia(k, { abierto: e.target.checked })}
       />
       {n}
      </label>
      {d.abierto ? (
       <span style={{ display: 'flex', gap: '.4rem', alignItems: 'center' }}>
        <input
         type="time"
         aria-label={'Abre el ' + n}
         value={d.desde}
         onChange={e => dia(k, { desde: e.target.value })}
        />
        a
        <input
         type="time"
         aria-label={'Cierra el ' + n}
         value={d.hasta}
         onChange={e => dia(k, { hasta: e.target.value })}
        />
       </span>
      ) : (
       <small>Cerrado</small>
      )}
     </div>
    )
   })}
   <button className="btn red" style={{ marginTop: '.8rem' }} onClick={guardar}>
    Guardar horario
   </button>
   {msg && (
    <p className="p-note" role="status" style={{ marginTop: '.6rem' }}>
     {msg}
    </p>
   )}
  </div>
 )
}