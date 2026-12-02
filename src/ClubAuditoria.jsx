import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
 collection,
 onSnapshot,
 query,
 orderBy,
 limit,
} from 'firebase/firestore'
import { db } from './fb'

const cuando = ms =>
 ms
  ? new Date(ms).toLocaleString('es-BO', {
     day: '2-digit',
     month: '2-digit',
     hour: '2-digit',
     minute: '2-digit',
    })
  : '—'

const Stat = ({ l, v }) => (
 <div className="p-card p-stat">
  <small>{l}</small>
  <b>{v}</b>
 </div>
)

// Estadísticas y registro del Club con datos reales (colecciones "stamps", "codes" y "users").
// No necesita guardar nada nuevo: el registro se arma con lo que ya existe en los códigos.
export default function ClubAuditoria() {
 const [stamps, setStamps] = useState([]),
  [codes, setCodes] = useState([]),
  [names, setNames] = useState({}),
  [canjes, setCanjes] = useState([]),
  [err, setErr] = useState('')

 useEffect(() => {
  const fail = e => setErr(e.code || e.message)
  const u1 = onSnapshot(
   query(collection(db, 'stamps'), limit(2000)),
   s => setStamps(s.docs.map(d => d.data())),
   fail
  )
  const u2 = onSnapshot(
   query(collection(db, 'codes'), orderBy('ts', 'desc'), limit(300)),
   s => setCodes(s.docs.map(d => d.data())),
   fail
  )
  const u3 = onSnapshot(
   collection(db, 'users'),
   s =>
    setNames(
     Object.fromEntries(
      s.docs.map(d => [d.id, d.data().nombre || d.data().email || d.id])
     )
    ),
   fail
  )
  const u4 = onSnapshot(
   query(collection(db, 'canjes'), orderBy('ts', 'desc'), limit(200)),
   s => setCanjes(s.docs.map(d => d.data())),
   fail
  )
  return () => {
   u1()
   u2()
   u3()
   u4()
  }
 }, [])

 const now = Date.now()
 const usados = codes.filter(c => c.used).length
 const vencidos = codes.filter(
  c => !c.used && c.exp?.toMillis && c.exp.toMillis() < now
 ).length

 // Recompensa = cada 5 sellos de un mismo cliente
 const porCliente = {}
 stamps.forEach(s => (porCliente[s.uid] = (porCliente[s.uid] || 0) + 1))
 // Los sellos de un canje se borran, así que: pendientes = lo que queda;
 // generadas = pendientes + ya canjeadas; sellos emitidos = los que hay + 5 por canje.
 const pendientes = Object.values(porCliente).reduce(
  (a, n) => a + Math.floor(n / 5),
  0
 )
 const recompensas = pendientes + canjes.length
 const emitidos = stamps.length + canjes.length * 5

 const eventos = []
 codes.forEach(c => {
  const por = (c.by || '').split('@')[0] || 'Personal'
  eventos.push({
   t: c.ts?.toMillis ? c.ts.toMillis() : 0,
   a: por,
   d: `Generó código ${c.code}`,
  })
  if (c.used)
   eventos.push({
    t: c.usedAt?.toMillis ? c.usedAt.toMillis() : 0,
    a: names[c.usedBy] || 'Cliente',
    d: `Canjeó el código ${c.code} (+1 sello)`,
   })
  else if (c.exp?.toMillis && c.exp.toMillis() < now)
   eventos.push({
    t: c.exp.toMillis(),
    a: 'Sistema',
    d: `El código ${c.code} expiró sin usar`,
    bad: true,
   })
 })
 canjes.forEach(c =>
  eventos.push({
   t: c.ts?.toMillis ? c.ts.toMillis() : 0,
   a: (c.by || '').split('@')[0] || 'Personal',
   d: `Entregó ${c.producto} gratis a ${c.nombre}`,
   gift: true,
  })
 )
 eventos.sort((a, b) => b.t - a.t)

 return (
  <>
   {err && (
    <p className="p-note" style={{ marginBottom: '1rem' }}>
     No se pudieron leer los datos del Club ({err}). Revisa las reglas de
     Firestore.
    </p>
   )}
   <div className="p-grid">
    <Stat l="Sellos emitidos" v={emitidos} />
    <Stat l="Recompensas generadas" v={recompensas} />
    <Stat l="Recompensas canjeadas" v={canjes.length} />
    <Stat l="Pendientes de canjear" v={pendientes} />
    <Stat l="Códigos de sello usados" v={usados} />
    <Stat l="QR vencidos sin usar" v={vencidos} />
   </div>
   <div className="p-card" style={{ marginTop: '1rem' }}>
    <h3>
     Hamburguesas gratis entregadas <span className="p-badge">{canjes.length}</span>
    </h3>
    {canjes.length ? (
     canjes.slice(0, 30).map((c, i) => (
      <div key={i} className="p-row">
       <span>
        <b>{c.producto}</b> para {c.nombre}
        <br />
        <small>
         {cuando(c.ts?.toMillis ? c.ts.toMillis() : 0)} · entregó{' '}
         {(c.by || '').split('@')[0]} · recompensa n.º {c.n}
        </small>
       </span>
       <span className="p-badge ok">{c.motivo}</span>
      </div>
     ))
    ) : (
     <p className="p-note">Aún no se entregó ninguna hamburguesa gratis.</p>
    )}
   </div>
   <div className="p-card" style={{ marginTop: '1rem' }}>
    <h3>Registro de actividad del Club</h3>
    {eventos.length ? (
     eventos.slice(0, 40).map((e, i) => (
      <motion.div
       key={i}
       className="p-row"
       initial={{ opacity: 0, x: -12 }}
       animate={{ opacity: 1, x: 0 }}
       transition={{ delay: Math.min(i, 10) * .04 }}
      >
       <span>
        <b>{cuando(e.t)}</b> · {e.a}
       </span>
       <span className={'p-badge' + (e.bad ? ' bad' : '')}>{e.d}</span>
      </motion.div>
     ))
    ) : (
     <p className="p-note">
      Aún no hay actividad. Genera un código desde el panel del empleado.
     </p>
    )}
    <p className="p-note" style={{ marginTop: '.8rem' }}>
     Muestra los últimos 40 eventos de los últimos 300 códigos. Los
     sellos de cada canje se descuentan del cliente y quedan contados aquí.
    </p>
   </div>
  </>
 )
}