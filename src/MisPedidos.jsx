import { money, soloMartes, esMartes } from './data'
import { agotado } from './useMenu'
import { useTiempos } from './Tiempos'

// El cuarto valor es la clave del tiempo estimado (lo edita el propietario en el panel)
const PASOS = [
 ['🧾', 'Recibimos tu pedido', 'Estamos revisando tu pago.', 'recibido'],
 ['✅', 'Aceptamos tu pedido', 'Tu pago está confirmado.', 'aceptado'],
 ['👨‍🍳', 'Estamos preparando', 'Tu pedido está en la cocina.', 'preparando'],
 ['🔔', '¡Ya puedes pasar a recogerlo!', 'Te esperamos.', null],
]

function Pedido({ o, onRepetir, tiempos }) {
 const cancelado = o.pe === 'rechazado',
  entregado = o.stn === 4
 // Lo que falta: este paso y los siguientes
 const faltan = PASOS.reduce(
  (s, p, i) => (i >= o.stn && p[3] ? s + (Number(tiempos?.[p[3]]) || 0) : s),
  0
 )

 return (
  <div
   style={{
    border: '1.5px solid rgba(128,128,128,.35)',
    borderRadius: 14,
    padding: '.9rem',
    flexShrink: 0,
   }}
  >
   <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.6rem' }}>
    <b>Pedido #{o.n}</b>
    <span>{money(o.total)}</span>
   </div>
   <small style={{ display: 'block', marginTop: '.3rem' }}>
    {o.fecha && `${o.fecha} · `}
    {(o.list || []).map(i => `${i.q}× ${i.n}`).join(', ')}
   </small>

   {cancelado ? (
    <p style={{ margin: '.6rem 0 0' }}>❌ Cancelado: no recibimos tu pago.</p>
   ) : entregado ? (
    <p style={{ margin: '.6rem 0 0' }}>🍔 Entregado. ¡Buen provecho!</p>
   ) : (
    <>
    {faltan > 0 && (
     <p style={{ margin: '.6rem 0 0', fontWeight: 600 }}>
      ⏱ Tiempo estimado: unos {faltan} min
     </p>
    )}
    <ol style={{ listStyle: 'none', margin: '.4rem 0 0', padding: 0 }}>
     {PASOS.map(([icono, titulo, detalle, clave], i) => {
      const actual = i === o.stn,
       hecho = i <= o.stn
      return (
       <li
        key={titulo}
        aria-current={actual ? 'step' : undefined}
        style={{
         display: 'flex',
         gap: '.7rem',
         padding: '.4rem 0',
         opacity: hecho ? 1 : .35,
        }}
       >
        <span aria-hidden="true">{icono}</span>
        <span>
         <span style={{ fontWeight: actual ? 700 : 400 }}>{titulo}</span>
         {actual && <small style={{ display: 'block' }}>{detalle}</small>}
        </span>
        {clave && !(i < o.stn) && tiempos?.[clave] > 0 && (
         <small style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>
          ≈ {tiempos[clave]} min
         </small>
        )}
       </li>
      )
     })}
    </ol>
    </>
   )}

   {(entregado || cancelado) && (
    <button className="btn red" style={{ marginTop: '.7rem' }} onClick={() => onRepetir(o)}>
     🔁 Repetir pedido
    </button>
   )}
  </div>
 )
}

// Seguimiento e historial dentro del carrito
export default function MisPedidos({ orders, onVolver, menu, cart, setCart, setNotes, say }) {
 const terminado = o => o.stn === 4 || o.pe === 'rechazado'
 const tiempos = useTiempos()
 const enCurso = orders.filter(o => !terminado(o)),
  historial = orders.filter(terminado)

 // Pone en el carrito lo mismo de un pedido anterior, con precios y stock de hoy
 const repetir = o => {
  const nuevo = { ...cart },
   notas = {},
   faltan = []
  let agregados = 0
  ;(o.list || []).forEach(i => {
   const p = menu.find(x => x.name === i.n)
   if (!p || agotado(p) || (soloMartes(p) && !esMartes())) return faltan.push(i.n)
   const quiere = (nuevo[p.id] || 0) + i.q,
    hay = typeof p.stock === 'number' ? p.stock : Infinity
   if (quiere > hay) faltan.push(i.n)
   nuevo[p.id] = Math.min(quiere, hay)
   if (i.nota) notas[p.id] = i.nota
   agregados++
  })
  setCart(nuevo)
  setNotes(n => ({ ...n, ...notas }))
  say(
   faltan.length
    ? `No hay suficiente o no está disponible hoy: ${faltan.join(', ')}`
    : 'Agregado a tu carrito'
  )
  if (agregados) onVolver()
 }

 return (
  <div
   style={{
    display: 'flex',
    flexDirection: 'column',
    gap: '.8rem',
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
   }}
  >
   <h3>Mis pedidos</h3>
   {!orders.length && <p>Aún no tienes pedidos.</p>}
   {enCurso.map(o => (
    <Pedido key={o.id} o={o} tiempos={tiempos} />
   ))}
   {historial.length > 0 && <h3>Historial</h3>}
   {historial.map(o => (
    <Pedido key={o.id} o={o} onRepetir={repetir} />
   ))}
   <button className="btn" style={{ flexShrink: 0 }} onClick={onVolver}>
    ← Volver al carrito
   </button>
  </div>
 )
}