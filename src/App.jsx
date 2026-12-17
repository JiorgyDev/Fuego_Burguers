import { useState, useEffect, useRef, Fragment } from 'react'
import { signOut } from 'firebase/auth'
import {
 addDoc,
 collection,
 onSnapshot,
 query,
 where,
 serverTimestamp,
} from 'firebase/firestore'
import { auth, db, FLOW } from './fb'
import { useSession } from './useSession'
import { useRecompensas } from './Stamps'
import Reclamar from './Reclamar'
import RedeemBox from './Redeembox'
import Splash, { Rot, Roll, SD } from './Splash'
import LoginForm from './Login'
import Telefono, { telValido } from './Telefono'
import InstalarApp from './InstalarApp'
import { useHorario, AvisoHorario } from './Horario'
import {
 motion,
 AnimatePresence,
 MotionConfig,
 useScroll,
 useTransform,
} from 'framer-motion'
import { CATS, PROMOS, PAGO, money, soloMartes, esMartes } from './data'
import useMenu, { agotado } from './useMenu'
import Hero from './sections/Hero'
import Historia from './sections/Historia'
import Menu from './sections/Menu'
import Promos from './sections/Promos'
import Club from './sections/Club'
import Contacto, { Footer } from './sections/Contacto'
import SectionNav, { useActiveSection } from './components/SectionNav'
import ColorFlow from './components/ColorFlow'
import MisPedidos from './MisPedidos'
import Cumple from './Cumple'
import { esRetornable } from './retornables'

// ---- Avisos al cliente cuando cambia el estado de su pedido ----
let _ac = null
const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null

// Se llama en un toque del cliente (al enviar el pedido): desbloquea el sonido y pide permiso de notificaciones
const prepararAvisos = () => {
 try {
  if (AC) {
   _ac = _ac || new AC()
   if (_ac.state === 'suspended') _ac.resume()
  }
 } catch {}
 try {
  if (typeof Notification !== 'undefined' && Notification.permission === 'default')
   Notification.requestPermission()
 } catch {}
}

// Dos tonos hacia arriba = buena noticia; tonos graves = mala noticia
const pitido = ok => {
 try {
  if (!_ac || _ac.state !== 'running') return
  const t = _ac.currentTime
  ;(ok ? [660, 880] : [330, 247]).forEach((f, i) => {
   const o = _ac.createOscillator(),
    g = _ac.createGain()
   o.type = 'sine'
   o.frequency.value = f
   g.gain.setValueAtTime(0.0001, t + i * 0.22)
   g.gain.exponentialRampToValueAtTime(0.5, t + i * 0.22 + 0.02)
   g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.2)
   o.connect(g)
   g.connect(_ac.destination)
   o.start(t + i * 0.22)
   o.stop(t + i * 0.22 + 0.25)
  })
 } catch {}
}

// Texto del estado del pedido que ve el cliente en "Mis pedidos"
const etiquetaPedido = o =>
 o.pe === 'por_verificar'
  ? 'Esperando confirmación de pago'
  : o.pe === 'rechazado'
  ? 'Pedido cancelado'
  : o.stn === 1 || o.stn === 2
  ? 'Preparando pedido'
  : o.stn === 3
  ? '¡Listo para recoger!'
  : o.st

const COLORS = [
 '#d62828',
 '#f77f00',
 '#fcbf49',
 '#1b1b1b',
 '#d62828',
 '#f77f00',
 '#fcbf49',
 '#1b1b1b',
 '#d62828',
 '#f77f00',
]

const Weave = ({ sm }) => (
 <div className={'weave' + (sm ? ' sm' : '')} aria-hidden="true">
  {COLORS.map((c, i) => (
   <motion.i
    key={i}
    style={{ background: c }}
    initial={{ scaleY: 0 }}
    animate={{ scaleY: 1 }}
    transition={{ delay: SD + .4 + i * .07, duration: .5, ease: 'easeOut' }}
   />
  ))}
 </div>
)

const Rv = ({ children, x = 0, y = 40, d = 0 }) => (
 <motion.div
  initial={{ opacity: 0, x, y }}
  whileInView={{ opacity: 1, x: 0, y: 0 }}
  viewport={{ once: true, margin: '-80px' }}
  transition={{ duration: .8, delay: d, ease: [.2, .8, .2, 1] }}
 >
  {children}
 </motion.div>
)

function Photo({ label }) {
 const r = useRef(null),
  { scrollYProgress: p } = useScroll({
   target: r,
   offset: ['start end', 'end start'],
  }),
  y = useTransform(p, [0, 1], [70, -70]),
  rot = useTransform(p, [0, 1], [-4, 4])

 return (
  <motion.div ref={r} className="ph" style={{ y, rotate: rot }}>
   {label}
  </motion.div>
 )
}

function Marquee({ t }) {
 const { scrollY } = useScroll(),
  x = useTransform(scrollY, v => -v * .35)

 return (
  <div
   aria-hidden="true"
   style={{
    overflow: 'hidden',
    background: 'var(--gold)',
    padding: 'clamp(.75rem, 2vw, 1rem) 0',
   }}
  >
   <motion.div
    style={{
     x,
     whiteSpace: 'nowrap',
     fontFamily: "'DM Serif Display',serif",
     fontSize: 'clamp(1.6rem, 6vw, 4rem)',
     color: 'var(--coffee)',
    }}
   >
    {(t + ' · ').repeat(14)}
   </motion.div>
  </div>
 )
}

// Fondo de fuego sin fotos ni videos: degradado + emoji grande de adorno.
// Cuando tengas una foto, cámbialo por <img src="..." style={{width:'100%',height:'100%',objectFit:'cover'}} />
function BgFire({ emoji = '🔥', opacity = 1 }) {
 return (
  <div
   aria-hidden="true"
   style={{
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
    opacity,
    background:
     'radial-gradient(circle at 70% 30%, #f77f00 0%, #d62828 38%, #1b0a06 85%)',
   }}
  >
   <span
    style={{
     position: 'absolute',
     right: '-4%',
     bottom: '-8%',
     fontSize: 'clamp(12rem, 45vw, 34rem)',
     lineHeight: 1,
     opacity: .18,
     userSelect: 'none',
    }}
   >
    {emoji}
   </span>
  </div>
 )
}

export default function App() {
 const [cat, setCat] = useState(CATS[0]),
  [cart, setCart] = useState({}),
  [open, setOpen] = useState(false),
  [ready, setReady] = useState(false),
  [navOpen, setNavOpen] = useState(false),
  [notes, setNotes] = useState({}), // nota opcional por producto del carrito: { [id]: 'sin lechuga' }
  [pagando, setPagando] = useState(false), // pantalla de pago con QR dentro del carrito
  [enviando, setEnviando] = useState(false),
  [aviso, setAviso] = useState(null) // aviso grande al cliente: { tipo, icono, t, d }
 const [login, setLogin] = useState(false),
  sess = useSession(),
  user = sess ? sess.name : null,
  // Sellos, recompensas canjeadas y disponibles (en tiempo real).
  // El círculo de sellos muestra el avance de la recompensa actual (0 a 5).
  rec = useRecompensas(sess && sess.uid),
  stamps = Math.min(5, rec.sellos)
   const [tel, setTel] = useState('')
    const [verPedidos, setVerPedidos] = useState(false)

 const [orders, setOrders] = useState([]),
  [toast, setToast] = useState('')
 const { list: MENU } = useMenu() // menú y stock en vivo desde Firestore (con respaldo en data.js)
  const horario = useHorario() // ¿el local está abierto ahora? 
 const MENU_WEB = MENU.filter(p => !esRetornable(p)) // lo que ve el cliente
 const { scrollY, scrollYProgress } = useScroll(),
  hy = useTransform(scrollY, [0, 400], [0, -70]),
  ho = useTransform(scrollY, [0, 350], [1, 0]),
  y = useTransform(scrollY, [0, 600], [0, 150])

 // Al cerrar el carrito se sale de la pantalla de pago
 useEffect(() => {
  if (!open) setPagando(false)
      if (!open) setVerPedidos(false)
 }, [open])

 const say = m => {
  setToast(m)
  setTimeout(() => setToast(''), 2500)
 }

 const avisoTimer = useRef(null),
  prevPedidos = useRef(null)

 const avisar = a => {
  setAviso(a)
  clearTimeout(avisoTimer.current)
  avisoTimer.current = setTimeout(() => setAviso(null), 12000)
  pitido(a.tipo !== 'mal')
  try {
   navigator.vibrate && navigator.vibrate(a.tipo === 'mal' ? [400] : [200, 100, 200])
  } catch {}
  try {
   if (typeof Notification !== 'undefined' && Notification.permission === 'granted')
    new Notification(a.t, { body: a.d })
  } catch {}
 }

 useEffect(() => {
  prevPedidos.current = null // al cambiar de sesión se empieza de cero (sin avisos por pedidos viejos)
    setTel('')
  if (!sess) {
   setOrders([])
   return
  }
  return onSnapshot(
   query(collection(db, 'orders'), where('uid', '==', sess.uid)),
   s => {
    const docs = s.docs.map(d => ({ id: d.id, ...d.data() }))
    if (prevPedidos.current) {
     docs.forEach(x => {
      const p = prevPedidos.current[x.id]
      if (!p) return // pedido recién creado por este mismo cliente
      if (x.pagoEstado === 'rechazado' && p.pe !== 'rechazado')
       avisar({
        tipo: 'mal',
        icono: '❌',
        t: `Pedido #${x.num} cancelado`,
        d: 'No recibimos tu pago, por eso lo cancelamos.',
       })
      else if (x.st === 3 && p.st < 3)
       avisar({
        tipo: 'ok',
        icono: '🔔',
        t: `¡Tu pedido #${x.num} está listo!`,
        d: 'Ya puedes pasar a recogerlo.',
       })
      else if (x.st >= 1 && p.st === 0 && x.pagoEstado !== 'rechazado')
       avisar({
        tipo: 'ok',
        icono: '👨‍🍳',
        t: `Preparando tu pedido #${x.num}`,
        d: 'Confirmamos tu pago. Ya estamos en ello.',
       })
     })
    }
    prevPedidos.current = Object.fromEntries(
     docs.map(x => [x.id, { st: x.st, pe: x.pagoEstado }])
    )
    setOrders(
     docs
      .sort((a, b) => (b.ts?.seconds || 0) - (a.ts?.seconds || 0))
      .map(x => ({
       id: x.id,
       n: x.num,
       items: x.count,
       list: x.items,
       fecha: x.ts?.toDate().toLocaleDateString('es-BO', { timeZone: 'America/La_Paz' }),
       total: x.total,
       st: FLOW[x.st],
       stn: x.st,
       pe: x.pagoEstado,
      }))
    )
   }
  )
 }, [sess]) // eslint-disable-line react-hooks/exhaustive-deps

 const items = MENU.filter(p => cart[p.id]).map(p => ({ ...p, q: cart[p.id] }))
 const total = items.reduce((s, p) => s + p.q * p.price, 0),
  count = items.reduce((s, p) => s + p.q, 0)

 const add = (p, quiet) => {
  if (agotado(p)) return say(`${p.name} está agotado`)
  if (soloMartes(p) && !esMartes()) return say(`${p.name} es solo los martes`)
  const hay = typeof p.stock === 'number' ? p.stock : Infinity
  if ((cart[p.id] || 0) >= hay) return say(`Solo quedan ${hay} de ${p.name}`)
  setCart(c => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }))
  if (!quiet) say(`${p.name} agregado`)
 }

 const dec = id => {
  if ((cart[id] || 0) <= 1)
   setNotes(n => {
    const m = { ...n }
    delete m[id]
    return m
   })
  setCart(c => {
   const n = { ...c, [id]: c[id] - 1 }
   if (!n[id]) delete n[id]
   return n
  })
 }

 // Agrega un texto rápido ("Sin lechuga") a la nota de un producto, sin repetirlo
 const addNota = (id, t) =>
  setNotes(n => {
   const cur = (n[id] || '').trim()
   if (cur.toLowerCase().includes(t.toLowerCase())) return n
   return { ...n, [id]: (cur ? cur + ', ' : '') + t }
  })

 // Revisa sesión, promos de martes y stock. Devuelve true si se puede seguir.
 const validar = () => {
  if (!user) {
   setOpen(false)
   setLogin(true)
   return false
  }
  // Si quedó en el carrito una promo de martes y ya no es martes, se quita
  const promo = items.find(p => soloMartes(p) && !esMartes())
  if (promo) {
   setCart(c => {
    const n = { ...c }
    delete n[promo.id]
    return n
   })
   say(`${promo.name} es solo los martes. Lo quitamos de tu pedido.`)
   return false
  }
  const sin = items.find(
   p => agotado(p) || (typeof p.stock === 'number' && p.q > p.stock)
  )
  if (sin) {
   say(`No alcanza el stock de ${sin.name}. Ajusta tu pedido.`)
   return false
  }
  return true
 }

 // Paso 1: del carrito pasa a la pantalla de pago con QR
  const send = () => {
  if (!horario.abierto) return say(horario.mensaje)
  if (validar()) {
   setPagando(true)
  }
 }

 // Paso 2: el cliente ya pagó con el QR. Recién ahí se crea el pedido,
 // que el local solo prepara cuando confirma que el pago llegó.
 const enviar = async () => {
  prepararAvisos()
  if (!validar()) return
    if (!telValido(tel)) return say('Escribe tu número de teléfono')
  setEnviando(true)
  try {
   await addDoc(collection(db, 'orders'), {
    uid: sess.uid,
    who: sess.name,
    tel: tel.trim(),
    items: items.map(p => {
     const nota = (notes[p.id] || '').trim().slice(0, 80)
     return { n: p.name, q: p.q, p: p.price, id: p.id, ...(nota ? { nota } : {}) }
    }),
    count,
    total,
    st: 0,
    mod: 'Recoger',
    num: Math.floor(Math.random() * 9000) + 1000,
    pago: 'QR',
    pagoEstado: 'por_verificar',
    ts: serverTimestamp(),
   })
   setCart({})
   setNotes({})
   setOpen(false)
   setPagando(true)
   say('Pedido enviado. Lo preparamos apenas confirmemos tu pago.')
  } catch (e) {
   console.error('Error al enviar el pedido:', e)
   console.log('DIAGNÓSTICO pedido →', {
    uidSesion: sess && sess.uid,
    uidFirebase: auth.currentUser && auth.currentUser.uid,
    emailFirebase: auth.currentUser && auth.currentUser.email,
    proyecto: db.app.options.projectId,
   })
   say('No se pudo enviar el pedido (' + (e.code || e.message) + ')')
  }
  setEnviando(false)
 }

 const words = 'Fuego Hamburguesas'.split(' ')

 return (
  <MotionConfig reducedMotion="user">
   <style>{`
    .nav-links {
     display: contents;
    }
    .burger {
     display: none;
     background: transparent;
     border: 1px solid currentColor;
     color: inherit;
     border-radius: 8px;
     padding: .35rem .65rem;
     font-size: 1.25rem;
     line-height: 1;
     cursor: pointer;
    }
    @media (max-width: 768px) {
     nav .wrap {
      flex-wrap: wrap;
      gap: .5rem;
      justify-content: space-between;
      align-items: center;
     }
     .burger {
      display: inline-flex;
      align-items: center;
      justify-content: center;
     }
     .nav-links {
      display: none;
      width: 100%;
      flex-direction: column;
      align-items: flex-start;
      gap: .75rem;
      padding: .75rem 0 .25rem;
      order: 10;
     }
     .nav-links.open {
      display: flex;
     }
     .nav-links a,
     .nav-links .btn {
      width: 100%;
      text-align: left;
     }
     .about {
      grid-template-columns: 1fr !important;
      gap: 2rem;
     }
     .grid {
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)) !important;
     }
     .tabs {
      overflow-x: auto;
      flex-wrap: nowrap;
      -webkit-overflow-scrolling: touch;
      padding-bottom: .5rem;
     }
     .promos {
      grid-template-columns: 1fr !important;
     }
     .stamps {
      gap: .5rem;
      flex-wrap: wrap;
      justify-content: center;
     }
     .drawer {
      width: 100% !important;
      max-width: 100vw !important;
     }
     .modal {
      width: min(92vw, 420px) !important;
     }
     .hero .row {
      flex-wrap: wrap;
      gap: .75rem;
     }
    }
    @media (max-width: 480px) {
     .hero h1 {
      font-size: clamp(2.2rem, 11vw, 3.2rem);
     }
     .line {
      flex-direction: column;
      align-items: flex-start;
      gap: .25rem;
     }
    }

    /* ---- Escritorio: carrito y fondo oscuro bien por encima de todo ---- */
    @media (min-width: 769px) {
     .veil {
      position: fixed !important;
      inset: 0 !important;
      z-index: 100 !important;
      background: rgba(20, 10, 6, .55) !important;
      -webkit-backdrop-filter: blur(2px);
      backdrop-filter: blur(2px);
     }
     .drawer {
      z-index: 110 !important;
      width: 460px !important;
      max-width: 100% !important;
      background: #fff8ee !important;
      box-shadow: -12px 0 40px rgba(0, 0, 0, .35);
      padding: 1.5rem !important;
      gap: 1rem;
      overflow-y: auto;
     }
     .modal {
      z-index: 120 !important;
     }
     .toast {
      z-index: 130 !important;
     }
    }
    /* ---- Líneas del carrito con nota opcional ---- */
    .cart-line {
     display: flex;
     flex-direction: column;
     gap: .5rem;
     padding: .85rem 0;
     border-bottom: 1px solid rgba(0, 0, 0, .1);
    }
    .cart-top {
     display: flex;
     justify-content: space-between;
     gap: .75rem;
     font-weight: 600;
    }
    .cart-bot {
     display: flex;
     justify-content: space-between;
     align-items: center;
    }
    .cart-qty {
     display: inline-flex;
     align-items: center;
     gap: .6rem;
    }
    .cart-qty button {
     width: 34px;
     height: 34px;
     border-radius: 50%;
     border: 1.5px solid currentColor;
     background: transparent;
     color: inherit;
     font-size: 1.1rem;
     line-height: 1;
     cursor: pointer;
    }
    .cart-note {
     width: 100%;
     box-sizing: border-box;
     padding: .55rem .8rem;
     border-radius: .6rem;
     border: 1.5px solid rgba(0, 0, 0, .2);
     background: #fff;
     color: inherit;
     font: inherit;
     font-size: 16px;
    }
    .cart-chips {
     display: flex;
     flex-wrap: wrap;
     gap: .4rem;
    }
    .cart-chips button {
     padding: .25rem .7rem;
     border-radius: 999px;
     border: 1px solid rgba(0, 0, 0, .25);
     background: #fff;
     color: inherit;
     font-size: .8rem;
     cursor: pointer;
    }
   `}</style>

   <motion.div
    style={{
     scaleX: scrollYProgress,
     position: 'fixed',
     top: 0,
     left: 0,
     right: 0,
     height: 4,
     background: 'var(--gold)',
     transformOrigin: '0 50%',
     zIndex: 60,
    }}
   />

   <AnimatePresence>
    {!ready && <Splash onDone={() => setReady(true)} />}
   </AnimatePresence>

   <nav>
    <div className="wrap">
     <span className="logo">Fuego 🔥</span>
     <div className={'nav-links' + (navOpen ? ' open' : '')}>
      {[
       ['menu', 'Menú'],
      //  ['nosotros', 'Nosotros'],
       ['promos', 'Novedades'],
       ['club', 'Club'],
       ['contacto', 'Contacto'],
      ].map(([h, t]) => (
       <a key={h} href={'#' + h} onClick={() => setNavOpen(false)}>
        <Roll t={t} />
       </a>
      ))}
      {sess && sess.role !== 'Cliente' && (
       <a href="#/panel" onClick={() => setNavOpen(false)}>
        Mi panel
       </a>
      )}
            <InstalarApp onClick={() => setNavOpen(false)} />
      <button
       className="btn alt"
       onClick={() => {
        setNavOpen(false)
        user ? signOut(auth) : setLogin(true)
       }}
      >
       {user ? `Hola, ${user} · Salir` : 'Ingresar'}
      </button>
     </div>
     <button
      className="btn"
      onClick={() => setOpen(true)}
      aria-label="Abrir carrito"
     >
      Carrito ({count})
     </button>
     <button
      className="burger"
      onClick={() => setNavOpen(o => !o)}
      aria-label="Abrir menú"
      aria-expanded={navOpen}
     >
      {navOpen ? '✕' : '☰'}
     </button>
    </div>
   </nav>

      <AvisoHorario h={horario} fijo />
   <Hero />

   {/* <Marquee t="Hamburguesas · Papas · Club Fuego" /> */}

   {/* <Historia /> */}

   <Menu menu={MENU_WEB} cats={CATS} cat={cat} setCat={setCat} add={add} agotado={agotado} />

   <Marquee t="Novedades · Promociones · Sellos" />

   <Promos promos={PROMOS} />

   <Club user={user} stamps={stamps}>
    <BgFire emoji="🍔" opacity={.3} />
    <div className="wrap" style={{ position: 'relative' }}>
     <Rv>
      <h2>Club Fuego</h2>
     </Rv>
     <Rv>
      <p style={{ maxWidth: '36rem' }}>
       Junta 5 sellos y tu próxima hamburguesa va gratis.
      </p>
     </Rv>
     <motion.div
      className="stamps"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: .7 }}
     >
      {[0, 1, 2, 3, 4].map(i => (
       <motion.div
        key={i}
        className={'stamp' + (i < stamps ? ' on' : '')}
        animate={
         i < stamps
          ? { scale: [1, 1.35, 1], rotate: [0, -12, 0] }
          : { scale: 1 }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 12 }}
       >
        {i < stamps ? '🍔' : ''}
       </motion.div>
      ))}
     </motion.div>
     {user ? (
      <p>
       Hola, {user}. Llevas {stamps} de 5 sellos.
      </p>
     ) : (
      <p>Ingresa para ver tu progreso.</p>
     )}
     <div
      className="row"
      style={{
       display: 'flex',
       gap: '1rem',
       flexWrap: 'wrap',
       marginTop: '1rem',
      }}
     >
      {!user && (
       <button className="btn" onClick={() => setLogin(true)}>
        Únete al Club Fuego
       </button>
      )}
      {user && <RedeemBox say={say} />}
      {user && <Cumple uid={sess.uid} />}
      {user && <Reclamar rec={rec} sess={sess} say={say} />}
     </div>
     <p className="note" style={{ marginTop: '1rem' }}>
      El sello se acredita con el código o QR que te da el personal. Vale 10
      minutos y se usa una sola vez.
     </p>
     {/* {user && (
      <div style={{ marginTop: '2rem' }}>
       <h3 style={{ color: 'var(--bone)' }}>Mis pedidos</h3>
       {orders.length ? (
        orders.map(o => (
         <div key={o.id} className="line">
          <span>
           Pedido #{o.n} · {o.items} productos
          </span>
          <span>
           {money(o.total)} · {etiquetaPedido(o)}
          </span>
         </div>
        ))
       ) : (
        <p className="note">Aún no tienes pedidos. Agrega algo del menú.</p>
       )}
      </div>
     )} */}
    </div>
   </Club>

   <Contacto />
   <Footer />

   <AnimatePresence>
    {open && (
     <Fragment key="carrito">
      <motion.div
       className="veil"
       initial={{ opacity: 0 }}
       animate={{ opacity: 1 }}
       exit={{ opacity: 0 }}
       onClick={() => setOpen(false)}
      />
      <motion.aside
       className="drawer"
       initial={{ x: '100%' }}
       animate={{ x: 0 }}
       exit={{ x: '100%' }}
       transition={{ type: 'spring', damping: 28, stiffness: 260 }}
      >
              {verPedidos ? (
                <MisPedidos
         orders={orders}
         onVolver={() => setVerPedidos(false)}
         menu={MENU_WEB}
         cart={cart}
         setCart={setCart}
         setNotes={setNotes}
         say={say}
        />
       ) : pagando ? (
        <>
         <h3>Paga con QR</h3>
         <p style={{ margin: 0 }}>
          Total a pagar: <b style={{ fontSize: '1.4rem' }}>{money(total)}</b>
         </p>
         <ol
          style={{
           margin: 0,
           paddingLeft: '1.2rem',
           display: 'grid',
           gap: '.35rem',
           fontSize: '.95rem',
          }}
         >
          <li>Abre la app de tu banco y escanea este QR.</li>
          <li>
           Paga exactamente <b>{money(total)}</b>.
          </li>
          <li>Vuelve aquí y pulsa «Ya pagué, enviar pedido».</li>
         </ol>
         <div style={{ textAlign: 'center' }}>
          <img
           src={PAGO.qr}
           alt="QR de pago"
           onError={e => {
            e.currentTarget.style.display = 'none'
            e.currentTarget.nextSibling.style.display = 'block'
           }}
           style={{
            maxWidth: 'min(260px, 100%)',
            borderRadius: 12,
            background: '#fff',
            padding: 8,
           }}
          />
          <p style={{ display: 'none' }} className="note">
           El QR de pago aún no está disponible. Avísanos por WhatsApp.
          </p>
          {PAGO.titular && (
           <small style={{ display: 'block', opacity: .7 }}>
            A nombre de {PAGO.titular}
           </small>
          )}
         </div>
         <small style={{ opacity: .7 }}>
          Tu pedido se empieza a preparar cuando el local confirme que recibió
          el pago.
         </small>
                  <Telefono uid={sess?.uid} value={tel} onChange={setTel} />
         <button
          className="btn red"
          disabled={enviando}
          onClick={enviar}
         >
          {enviando ? 'Enviando…' : 'Ya pagué, enviar pedido'}
         </button>
         <button className="btn" onClick={() => setPagando(false)}>
          ← Volver al carrito
         </button>
        </>
       ) : (
        <>
               {user && (
        <button className="btn" onClick={() => setVerPedidos(true)}>
         📦 Mis pedidos
        </button>
       )}
       <h3>Tu pedido</h3>
       {items.length > 0 && (
        <small style={{ opacity: .7 }}>
         Puedes agregar una nota a cada producto (opcional).
        </small>
       )}
       {items.length ? (
        items.map(p => (
         <div key={p.id} className="cart-line">
          <div className="cart-top">
           <span>{p.name}</span>
           <span>{money(p.q * p.price)}</span>
          </div>
          <div className="cart-bot">
           <span className="cart-qty">
            <button onClick={() => dec(p.id)} aria-label="Quitar uno">
             −
            </button>
            <b>{p.q}</b>
            <button onClick={() => add(p, true)} aria-label="Agregar uno">
             +
            </button>
           </span>
           <small>
            {p.q} × {money(p.price)}
           </small>
          </div>
          {p.cat === 'Hamburguesas' && (
           <div className="cart-chips">
            {['Sin lechuga', 'Sin tomate', 'Sin salsa'].map(t => (
             <button key={t} onClick={() => addNota(p.id, t)}>
              {t}
             </button>
            ))}
           </div>
          )}
          <input
           className="cart-note"
           type="text"
           maxLength={80}
           placeholder="Nota opcional: ej. sin lechuga"
           aria-label={'Nota para ' + p.name}
           value={notes[p.id] || ''}
           onChange={e => setNotes(n => ({ ...n, [p.id]: e.target.value }))}
          />
         </div>
        ))
       ) : (
        <p>Tu carrito está vacío. Elige algo del menú.</p>
       )}
       {items.length > 0 && (
        <>
         <b>Total: {money(total)}</b>
                  <AvisoHorario h={horario} />
         <button className="btn red" disabled={!horario.abierto} onClick={send}>
          {user ? 'Continuar al pago' : 'Ingresar para pedir'}
         </button>
        </>
       )}
       <button className="btn" onClick={() => setOpen(false)}>
        Seguir viendo el menú
       </button>
        </>
       )}
      </motion.aside>
     </Fragment>
    )}

    {login && (
     <Fragment key="login">
      <motion.div
       className="veil"
       initial={{ opacity: 0 }}
       animate={{ opacity: 1 }}
       exit={{ opacity: 0 }}
       onClick={() => setLogin(false)}
      />
      <motion.div
       className="modal"
       initial={{ opacity: 0, y: '-45%', x: '-50%' }}
       animate={{ opacity: 1, y: '-50%', x: '-50%' }}
       exit={{ opacity: 0, y: '-45%', x: '-50%' }}
      >
       <LoginForm
        onDone={r => {
         setLogin(false)
         say('Sesión iniciada')
         if (r !== 'Cliente') location.hash = '#/panel'
        }}
       />
      </motion.div>
     </Fragment>
    )}

    {aviso && (
     <motion.div
      key="aviso"
      role="alert"
      initial={{ opacity: 0, y: -30, x: '-50%' }}
      animate={{ opacity: 1, y: 0, x: '-50%' }}
      exit={{ opacity: 0, y: -30, x: '-50%' }}
      style={{
       position: 'fixed',
       top: '5.5rem',
       left: '50%',
       zIndex: 140,
       width: 'min(92vw, 420px)',
       background: aviso.tipo === 'mal' ? '#d62828' : '#2e7d32',
       color: '#fff',
       borderRadius: '1rem',
       padding: '1rem 1.1rem',
       boxShadow: '0 12px 32px rgba(0,0,0,.35)',
       display: 'flex',
       gap: '.8rem',
       alignItems: 'flex-start',
      }}
     >
      <span style={{ fontSize: '1.7rem', lineHeight: 1 }} aria-hidden="true">
       {aviso.icono}
      </span>
      <div style={{ flex: 1 }}>
       <b style={{ display: 'block' }}>{aviso.t}</b>
       <small>{aviso.d}</small>
      </div>
      <button
       aria-label="Cerrar aviso"
       onClick={() => setAviso(null)}
       style={{
        background: 'transparent',
        color: 'inherit',
        fontSize: '1.2rem',
        lineHeight: 1,
        cursor: 'pointer',
       }}
      >
       ✕
      </button>
     </motion.div>
    )}

    {toast && (
     <motion.div
      key="toast"
      className="toast"
      initial={{ opacity: 0, y: 20, x: '-50%' }}
      animate={{ opacity: 1, y: 0, x: '-50%' }}
      exit={{ opacity: 0, y: 20, x: '-50%' }}
     >
      {toast}
     </motion.div>
    )}
   </AnimatePresence>
  </MotionConfig>
 )
}