import { useRef, useState, useEffect } from 'react'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion'
import { createPortal } from 'react-dom'
import { money, soloMartes, esMartes, CAT_ICONS } from '../data'
import { Words, EASE } from '../components/motion'

// Categorías que se muestran como carrusel (de lado). Vacío = todas en grilla.
// Para volver a poner una como carrusel: const CARRUSEL = ['Hamburguesas']
// Si renombras una categoría en data.js, cámbiala también aquí (o pásala por props).
const CARRUSEL = []

/* ───────── Imagen / emoji de la tarjeta ───────── */
function Pic({ p, h }) {
  const [big, setBig] = useState(false)

  // Con la foto ampliada: Escape cierra y la página no se desplaza por detrás
  useEffect(() => {
    if (!big) return
    const esc = e => e.key === 'Escape' && setBig(false)
    window.addEventListener('keydown', esc)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = prev
    }
  }, [big])

  const abrir = p.img
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Ampliar foto de ${p.name}`,
        onClick: () => setBig(true),
        onKeyDown: e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setBig(true)
          }
        },
      }
    : null

  return (
    <>
      <div
        className="pic"
                style={{
          height: p.img ? Math.max(h, 190) : h,
          overflow: 'hidden',
          background: p.img ? '#fff' : undefined,
          cursor: p.img ? 'zoom-in' : undefined,
        }}
        {...abrir}
      >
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
                objectFit: 'contain',
                padding: '.5rem',
                boxSizing: 'border-box',
                display: 'block',
              }}
            />
          ) : (
            p.emoji
          )}
        </motion.div>
      </div>

      {p.img &&
        createPortal(
          <AnimatePresence>
            {big && (
              <motion.div
                key="visor"
                role="dialog"
                aria-modal="true"
                aria-label={p.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setBig(false)}
                style={{
                  position: 'fixed',
                  inset: 0,
                  zIndex: 200,
                  background: 'rgba(20,10,6,.82)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '.8rem',
                  padding: '1rem',
                }}
              >
                <button
                  aria-label="Cerrar foto"
                  onClick={e => {
                    e.stopPropagation()
                    setBig(false)
                  }}
                  style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: '#fff',
                    color: '#1b1b1b',
                    fontSize: '1.3rem',
                    cursor: 'pointer',
                  }}
                >
                  ✕
                </button>
                <motion.img
                  src={p.img}
                  alt={p.name}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  onClick={e => e.stopPropagation()}
                  style={{
                    width: 'min(92vw, 560px)',
                    maxHeight: '75vh',
                    objectFit: 'contain',
                    background: '#fff8ee',
                    borderRadius: 16,
                    padding: '.6rem',
                    boxSizing: 'border-box',
                  }}
                />
                <b style={{ color: '#fff' }}>{p.name}</b>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}

/* ───────── Tarjeta de producto (la usan el carrusel y la grilla) ───────── */
function Card({ p, add, agotado, picH, entry }) {
  const out = agotado(p)
  const martes = soloMartes(p)
  const cerrado = martes && !esMartes() // promo de martes en otro día
  const bloqueado = out || cerrado
  // Semáforo de stock: 15 o más = verde, de 6 a 14 = amarillo, 5 o menos = rojo
  const stock = typeof p.stock === 'number' && p.stock > 0 ? p.stock : 0
  const aviso =
    stock >= 15
      ? { txt: 'Quedan 15 o más', bg: '#2e7d32', fg: '#fff' }
      : stock >= 6
      ? { txt: `Quedan ${stock}`, bg: '#fcbf49', fg: '#1b1b1b' }
      : stock >= 1
      ? {
          txt: stock === 1 ? '¡Queda 1!' : `¡Quedan ${stock}!`,
          bg: '#d62828',
          fg: '#fff',
        }
      : null

  return (
    <motion.article
      className="card"
      variants={{ h: { y: -6 } }}
      whileHover="h"
      style={{ display: 'flex', flexDirection: 'column' }}
      {...entry}
    >
      {out ? (
        <span className="tag out">Agotado</span>
      ) : martes ? (
        <span className={'tag' + (cerrado ? ' out' : '')}>
          {cerrado ? 'Solo martes' : '¡Hoy es martes!'}
        </span>
      ) : (
        p.top && <span className="tag">Destacado</span>
      )}
      <Pic p={p} h={picH} />
      <div className="in" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3>{p.name}</h3>
        <p>{p.desc}</p>
        {aviso && (
          <span
            style={{
              alignSelf: 'flex-start',
              margin: '.25rem 0 .5rem',
              padding: '.2rem .7rem',
              borderRadius: 999,
              background: aviso.bg,
              color: aviso.fg,
              fontSize: '.8rem',
              fontWeight: 700,
              lineHeight: 1.3,
            }}
          >
            {aviso.txt}
          </span>
        )}
        <div className="f" style={{ marginTop: 'auto' }}>
          <b>{money(p.price)}</b>
          <motion.button
            whileTap={bloqueado ? undefined : { scale: 0.9 }}
            className="btn red"
            disabled={bloqueado}
            style={bloqueado ? { opacity: 0.4 } : null}
            onClick={() => add(p)}
          >
            {out ? 'Agotado' : cerrado ? 'Solo martes' : 'Agregar'}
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
   Todas las categorías van una debajo de otra. La barra de categorías queda fija arriba
   y se actualiza sola mientras bajas con el scroll; tocar una categoría también te lleva a ella.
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
  const reduce = useReducedMotion()
  const tabsRef = useRef(null)
  const barRef = useRef(null)
  const secRefs = useRef({})
  const catRef = useRef(cat)
  catRef.current = cat
  const lockRef = useRef(0)
  const spyRef = useRef(null)
  const [edge, setEdge] = useState({ l: false, r: false })
  const [tocado, setTocado] = useState(false)
  const [off, setOff] = useState({ nav: 0, bar: 56 })
  const icono = Object.fromEntries(CAT_ICONS)

  // Altura de la barra de navegación (si es fija) y de la barra de categorías
  useEffect(() => {
    const nav = document.querySelector('nav')
    const medirOff = () => {
      const pos = nav ? getComputedStyle(nav).position : ''
      const n =
        nav && (pos === 'fixed' || pos === 'sticky')
          ? Math.round(nav.getBoundingClientRect().height)
          : 0
      const b = barRef.current
        ? Math.round(barRef.current.getBoundingClientRect().height)
        : 56
      setOff(o => (o.nav === n && o.bar === b ? o : { nav: n, bar: b }))
    }
    medirOff()
    window.addEventListener('resize', medirOff)
    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(medirOff)
      if (nav) ro.observe(nav)
      if (barRef.current) ro.observe(barRef.current)
    }
    return () => {
      window.removeEventListener('resize', medirOff)
      if (ro) ro.disconnect()
    }
  }, [])

  // Mide si hay más categorías escondidas a la izquierda o a la derecha de la barra
  const medir = () => {
    const el = tabsRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const l = max > 4 && el.scrollLeft > 4
    const r = max > 4 && el.scrollLeft < max - 4
    setEdge(e => (e.l === l && e.r === r ? e : { l, r }))
  }
  useEffect(() => {
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [cats]) // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll → categoría activa: la última categoría cuyo título ya pasó bajo la barra fija
  useEffect(() => {
    let raf = 0
    const run = () => {
      if (Date.now() < lockRef.current) return // mientras viaja por un clic, no cambia
      const line = off.nav + off.bar + 40
      let act = cats[0]
      cats.forEach(c => {
        const el = secRefs.current[c]
        if (el && el.getBoundingClientRect().top <= line) act = c
      })
      if (act !== catRef.current) setCat(act)
    }
    spyRef.current = run
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(run)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    run()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [cats, off, setCat])

  // Tocar una categoría de la barra: baja suave hasta ella
  const ir = c => {
    const el = secRefs.current[c]
    if (!el) return
    lockRef.current = Date.now() + 900
    setCat(c)
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    setTimeout(() => spyRef.current && spyRef.current(), 1000)
  }

  // La categoría activa siempre se centra sola en la barra
  useEffect(() => {
    const el = tabsRef.current
    const b = el && el.querySelector('[aria-selected="true"]')
    if (!el || !b || el.scrollWidth - el.clientWidth <= 4) return
    const left =
      b.getBoundingClientRect().left -
      el.getBoundingClientRect().left +
      el.scrollLeft -
      (el.clientWidth - b.offsetWidth) / 2
    el.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' })
  }, [cat]) // eslint-disable-line react-hooks/exhaustive-deps

  // Al llegar al menú, la barra se mueve un poquito sola para avisar que hay más
  useEffect(() => {
    const el = tabsRef.current
    if (!el || reduce || typeof IntersectionObserver === 'undefined') return
    let t1, t2
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        const max = el.scrollWidth - el.clientWidth
        if (max <= 4) return
        t1 = setTimeout(
          () => el.scrollTo({ left: Math.min(80, max), behavior: 'smooth' }),
          600
        )
        t2 = setTimeout(() => el.scrollTo({ left: 0, behavior: 'smooth' }), 1600)
      },
      { threshold: 0.6 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Difuminado en los bordes cuando hay categorías escondidas
  const fade =
    edge.l || edge.r
      ? `linear-gradient(to right, ${
          edge.l ? 'transparent 0, #000 36px' : '#000 0'
        }, ${edge.r ? '#000 calc(100% - 36px), transparent 100%' : '#000 100%'})`
      : undefined

  return (
    <section id="menu" style={{ background: '#2a17100a' }}>
      <div className="wrap">
        <Words text="Menú" />

        {/* Barra de categorías fija mientras se baja por el menú */}
        <div
          ref={barRef}
          style={{
            position: 'sticky',
            top: off.nav,
            zIndex: 40,
            margin: '0 -1.25rem',
            padding: '.6rem 1.25rem .45rem',
            background: 'var(--bone, #f6efe2)',
            boxShadow: '0 8px 14px -12px rgba(0,0,0,.45)',
          }}
        >
          <div
            ref={tabsRef}
            className="tabs"
            role="tablist"
            onScroll={medir}
            onPointerDown={() => setTocado(true)}
            onTouchStart={() => setTocado(true)}
            onWheel={() => setTocado(true)}
            style={{
              marginBottom: 0,
              ...(fade ? { WebkitMaskImage: fade, maskImage: fade } : null),
            }}
          >
            {cats.map(c => (
              <button
                key={c}
                role="tab"
                aria-selected={c === cat}
                className={'tab' + (c === cat ? ' on' : '')}
                onClick={() => ir(c)}
              >
                {c === cat && <motion.span layoutId="pill" className="pill" />}
                {c}
              </button>
            ))}
          </div>
          {edge.r && !tocado && cat === cats[0] && (
            <motion.p
              className="note"
              aria-hidden="true"
              style={{ margin: '.35rem 0 0', fontSize: '.8rem' }}
              animate={reduce ? undefined : { x: [0, 6, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              Desliza para ver más categorías →
            </motion.p>
          )}
        </div>

        {/* Todas las categorías, una debajo de otra */}
        {cats.map(c => {
          const items = menu.filter(p => p.cat === c)
          const carrusel = carruselCats.includes(c)
          return (
            <div
              key={c}
              ref={el => {
                secRefs.current[c] = el
              }}
              style={{
                scrollMarginTop: off.nav + off.bar + 8,
                paddingTop: '1.75rem',
              }}
            >
              <motion.h3
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, ease: EASE }}
                style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: 'clamp(1.5rem, 4.5vw, 2.2rem)',
                  margin: '0 0 1rem',
                }}
              >
                {icono[c] ? icono[c] + ' ' : ''}
                {c}
              </motion.h3>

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
                        transition: {
                          duration: 0.5,
                          delay: (i % 4) * 0.06,
                          ease: EASE,
                        },
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        })}

        
      </div>
    </section>
  )
}