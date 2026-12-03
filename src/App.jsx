import { useState, useEffect, useRef } from 'react'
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
import {
 motion,
 AnimatePresence,
 MotionConfig,
 useScroll,
 useTransform,
} from 'framer-motion'
import { CATS, PROMOS, money, soloMartes, esMartes } from './data'
import useMenu, { agotado } from './useMenu'
import Hero from './sections/Hero'
import Historia from './sections/Historia'
import Menu from './sections/Menu'
import Promos from './sections/Promos'
import Club from './sections/Club'
import Contacto, { Footer } from './sections/Contacto'
import SectionNav, { useActiveSection } from './components/SectionNav'
import ColorFlow from './components/ColorFlow'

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
  [notes, setNotes] = useState({}) // nota opcional por producto del carrito: { [id]: 'sin lechuga' }
 const [login, setLogin] = useState(false),
  sess = useSession(),
  user = sess ? sess.name : null,
  // Sellos, recompensas canjeadas y disponibles (en tiempo real).
  // El círculo de sellos muestra el avance de la recompensa actual (0 a 5).
  rec = useRecompensas(sess && sess.uid),
  stamps = Math.min(5, rec.sellos)
 const [orders, setOrders] = useState([]),
  [toast, setToast] = useState('')
 const { list: MENU } = useMenu() // menú y stock en vivo desde Firestore (con respaldo en data.js)
 const { scrollY, scrollYProgress } = useScroll(),
  hy = useTransform(scrollY, [0, 400], [0, -70]),
  ho = useTransform(scrollY, [0, 350], [1, 0]),
  y = useTransform(scrollY, [0, 600], [0, 150])

 const say = m => {
  setToast(m)
  setTimeout(() => setToast(''), 2500)
 }

 useEffect(() => {
  if (!sess) {
   setOrders([])
   return
  }
  return onSnapshot(
   query(collection(db, 'orders'), where('uid', '==', sess.uid)),
   s =>
    setOrders(
     s.docs
      .map(d => d.data())
      .sort((a, b) => (b.ts?.seconds || 0) - (a.ts?.seconds || 0))
      .map(x => ({
       n: x.num,
       items: x.count,
       total: x.total,
       st: FLOW[x.st],
      }))
    )
  )
 }, [sess])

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

 const send = async () => {
  if (!user) {
   setOpen(false)
   setLogin(true)
   return
  }
  // Si quedó en el carrito una promo de martes y ya no es martes, se quita
  const promo = items.find(p => soloMartes(p) && !esMartes())
  if (promo) {
   setCart(c => {
    const n = { ...c }
    delete n[promo.id]
    return n
   })
   return say(`${promo.name} es solo los martes. Lo quitamos de tu pedido.`)
  }
  const sin = items.find(
   p => agotado(p) || (typeof p.stock === 'number' && p.q > p.stock)
  )
  if (sin) return say(`No alcanza el stock de ${sin.name}. Ajusta tu pedido.`)
  try {
   await addDoc(collection(db, 'orders'), {
    uid: sess.uid,
    who: sess.name,
    items: items.map(p => {
     const nota = (notes[p.id] || '').trim().slice(0, 80)
     return { n: p.name, q: p.q, p: p.price, id: p.id, ...(nota ? { nota } : {}) }
    }),
    count,
    total,
    st: 0,
    mod: 'Recoger',
    num: Math.floor(Math.random() * 9000) + 1000,
    ts: serverTimestamp(),
   })
   setCart({})
   setNotes({})
   setOpen(false)
   say('Pedido enviado')
  } catch (e) {
   say('No se pudo enviar el pedido')
  }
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
       ['nosotros', 'Nosotros'],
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

   <Hero />

   <Marquee t="Hamburguesas · Papas · Club Fuego" />

   <Historia />

   <Menu menu={MENU} cats={CATS} cat={cat} setCat={setCat} add={add} agotado={agotado} />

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
      {user && <Reclamar rec={rec} sess={sess} say={say} />}
     </div>
     <p className="note" style={{ marginTop: '1rem' }}>
      El sello se acredita con el código o QR que te da el personal. Vale 10
      minutos y se usa una sola vez.
     </p>
     {user && (
      <div style={{ marginTop: '2rem' }}>
       <h3 style={{ color: 'var(--bone)' }}>Mis pedidos</h3>
       {orders.length ? (
        orders.map(o => (
         <div key={o.n} className="line">
          <span>
           Pedido #{o.n} · {o.items} productos
          </span>
          <span>
           {money(o.total)} · {o.st}
          </span>
         </div>
        ))
       ) : (
        <p className="note">Aún no tienes pedidos. Agrega algo del menú.</p>
       )}
      </div>
     )}
    </div>
   </Club>

   <Contacto />
   <Footer />

   <AnimatePresence>
    {open && (
     <>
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
         <button className="btn red" onClick={send}>
          {user ? 'Enviar pedido' : 'Ingresar para pedir'}
         </button>
        </>
       )}
       <button className="btn" onClick={() => setOpen(false)}>
        Seguir viendo el menú
       </button>
      </motion.aside>
     </>
    )}

    {login && (
     <>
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
     </>
    )}

    {toast && (
     <motion.div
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