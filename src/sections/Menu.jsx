import { useRef, useState, useEffect } from 'react'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion'
import { money } from '../data'
import { Words, EASE } from '../components/motion'

// Estas categorías se muestran como carrusel; el resto, como grilla.
// Si renombras una categoría en data.js, cámbiala también aquí (o pásala por props).
const CARRUSEL = ['Hamburguesas', 'Combos']

/* ───────── Imagen / emoji de la tarjeta ───────── */
function Pic({ p, h }) {
  return (
    <div className="pic" style={{ height: h, overflow: 'hidden' }}>
      <motion.div
        variants={{ h: p.img ? { scale: 1.08 } : { scale: 1.14, rotate: -4 } }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        style={p.img ? { width: '100%', height: '100%' } : null}
      >
        {p.img ? (
          <img
            src={p.img}
            alt={p.name}
            loading="lazy"
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : (
          p.emoji
        )}
      </motion.div>
    </div>
  )
}

/* ───────── Tarjeta de producto (la usan el carrusel y la grilla) ───────── */
function Card({ p, add, agotado, picH, entry }) {
  const out = agotado(p)
  return (
    <motion.article
      className="card"
      variants={{ h: { y: -6 } }}
      whileHover="h"
      style={{ display: 'flex', flexDirection: 'column' }}
      {...entry}
    >
      {p.top && <span className="tag">Destacado</span>}
      {out && <span className="tag out">Agotado</span>}
      <Pic p={p} h={picH} />
      <div className="in" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3>{p.name}</h3>
        <p>
          {p.desc}
          {typeof p.stock === 'number' && p.stock > 0 && p.stock <= 5 && (
            <small> · Quedan {p.stock}</small>
          )}
        </p>
        <div className="f" style={{ marginTop: 'auto' }}>
          <b>{money(p.price)}</b>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="btn red"
            disabled={out}
            style={out ? { opacity: 0.4 } : null}
            onClick={() => add(p)}
          >
            Agregar
          </motion.button>
        </div>
      </div>
    </motion.article>
  )
}

/* ───────── Carrusel: scroll táctil, arrastre con mouse, flechas y teclado ───────── */
function Carrusel({ items, add, agotado }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const prog = useMotionValue(0)
  const [edge, setEdge] = useState({ start: true, end: false })
  const drag = useRef({ on: false, x: 0, left: 0, moved: false })

  const onScroll = () => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    prog.set(max > 0 ? el.scrollLeft / max : 0)
    const start = el.scrollLeft < 4
    const end = el.scrollLeft > max - 4
    setEdge(e => (e.start === start && e.end === end ? e : { start, end }))
  }
  useEffect(onScroll, [items]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = dir => {
    const el = ref.current
    if (!el) return
    el.scrollBy({
      left: dir * Math.min(el.clientWidth * 0.8, 340),
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  // Arrastre solo con mouse; en pantallas táctiles el navegador ya desliza solo.
  const down = e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { on: true, x: e.clientX, left: ref.current.scrollLeft, moved: false }
  }
  const move = e => {
    const d = drag.current
    if (!d.on) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true
      ref.current.style.scrollSnapType = 'none'
      ref.current.style.cursor = 'grabbing'
    }
    if (d.moved) ref.current.scrollLeft = d.left - dx
  }
  const up = () => {
    const d = drag.current
    if (!d.on) return
    d.on = false
    if (d.moved) {
      ref.current.style.scrollSnapType = ''
      ref.current.style.cursor = ''
    }
  }
  // Si arrastraste, el soltar no debe contar como clic en "Agregar".
  const noClick = e => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  const arrow = disabled => ({
    width: 44,
    height: 44,
    borderRadius: '50%',
    background: 'var(--coffee)',
    color: 'var(--bone)',
    fontSize: '1.2rem',
    opacity: disabled ? 0.3 : 1,
    flex: '0 0 auto',
  })

  return (
    <div>
      <style>{`
        .menu-rail {
          display: flex; gap: 1.25rem;
          overflow-x: auto; overscroll-behavior-x: contain;
          scroll-snap-type: x mandatory; scroll-padding-left: 1.25rem;
          margin: 0 -1.25rem; padding: .5rem 1.25rem 1.5rem;
          scrollbar-width: none; cursor: grab; user-select: none;
          -webkit-overflow-scrolling: touch;
        }
        .menu-rail::-webkit-scrollbar { display: none; }
        .menu-rail:focus-visible { outline: 3px solid var(--gold); outline-offset: -3px; border-radius: 1rem; }
        .menu-rail > .card { flex: 0 0 min(78vw, 300px); scroll-snap-align: start; }
      `}</style>

      <div
        ref={ref}
        className="menu-rail"
        role="region"
        aria-label="Productos, desliza para ver más"
        tabIndex={0}
        onScroll={onScroll}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onClickCapture={noClick}
        onDragStart={e => e.preventDefault()}
      >
        {items.map((p, i) => (
          <Card
            key={p.id}
            p={p}
            add={add}
            agotado={agotado}
            picH={180}
            entry={{
              initial: { opacity: 0, x: 40 },
              animate: { opacity: 1, x: 0 },
              transition: { delay: i * 0.06, duration: 0.5, ease: EASE },
            }}
          />
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div
          aria-hidden="true"
          style={{
            flex: 1,
            height: 3,
            borderRadius: 3,
            background: '#1c121022',
            overflow: 'hidden',
          }}
        >
          <motion.div
            style={{
              height: '100%',
              background: 'var(--red)',
              transformOrigin: '0 50%',
              scaleX: prog,
            }}
          />
        </div>
        <motion.button
          whileTap={{ scale: 0.88 }}
          style={arrow(edge.start)}
          disabled={edge.start}
          onClick={() => go(-1)}
          aria-label="Anterior"
        >
          ←
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.88 }}
          style={arrow(edge.end)}
          disabled={edge.end}
          onClick={() => go(1)}
          aria-label="Siguiente"
        >
          →
        </motion.button>
      </div>
    </div>
  )
}

/* ───────── Sección Menú ─────────
   La lógica (categoría activa, carrito, stock) sigue en App.jsx y llega por props. */
export default function Menu({
  menu,
  cats,
  cat,
  setCat,
  add,
  agotado,
  carruselCats = CARRUSEL,
}) {
  const items = menu.filter(p => p.cat === cat)
  const carrusel = carruselCats.includes(cat)

  return (
    <section id="menu" style={{ background: '#2a17100a' }}>
      <div className="wrap">
        <Words text="Menú" />

        <div className="tabs" role="tablist">
          {cats.map(c => (
            <button
              key={c}
              role="tab"
              aria-selected={c === cat}
              className={'tab' + (c === cat ? ' on' : '')}
              onClick={() => setCat(c)}
            >
              {c === cat && <motion.span layoutId="pill" className="pill" />}
              {c}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={cat}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {!items.length ? (
              <p className="note">Pronto habrá productos en esta categoría.</p>
            ) : carrusel ? (
              <Carrusel items={items} add={add} agotado={agotado} />
            ) : (
              <div className="grid">
                {items.map((p, i) => (
                  <Card
                    key={p.id}
                    p={p}
                    add={add}
                    agotado={agotado}
                    picH={130}
                    entry={{
                      initial: { opacity: 0, scale: 0.92, y: 30 },
                      whileInView: { opacity: 1, scale: 1, y: 0 },
                      viewport: { once: true, margin: '-40px' },
                      transition: { duration: 0.5, delay: (i % 4) * 0.06, ease: EASE },
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="note" style={{ marginTop: '1rem' }}>
          Precios y fotos provisionales.
        </p>
      </div>
    </section>
  )
}