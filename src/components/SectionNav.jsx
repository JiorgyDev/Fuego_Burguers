import { useState, useEffect } from 'react'

/** Devuelve el id de la sección que cruza el centro de la pantalla (null si estás en el hero). */
export function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  const key = ids.join('|')

  useEffect(() => {
    const els = ids.map(id => document.getElementById(id)).filter(Boolean)
    if (!els.length || !('IntersectionObserver' in window)) return

    // Una franja fina en el centro de la pantalla: la sección que la toca es la activa
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-48% 0px -48% 0px' }
    )
    els.forEach(el => io.observe(el))

    // Al volver arriba, antes de la primera sección, no hay ninguna activa
    const onScroll = () => {
      if (window.scrollY + window.innerHeight * 0.5 < els[0].offsetTop) {
        setActive(null)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return active
}

/* Puntos de navegación a la derecha (solo en pantallas anchas).
   `items`: [[id, 'Etiqueta'], ...]   `active`: id devuelto por useActiveSection.
   También agrega el subrayado del enlace activo en el nav (nav a.on)
   y ajustes globales de scroll. */
export default function SectionNav({ items, active }) {
  return (
    <>
      <style>{`
        section[id] { scroll-margin-top: 3.5rem; }
        nav a.on { border-bottom: 2px solid var(--gold); padding-bottom: 2px; }

        .sdots {
          position: fixed; right: 1rem; top: 50%; transform: translateY(-50%);
          z-index: 35; list-style: none; margin: 0; padding: 0;
          display: none; flex-direction: column; gap: .35rem;
        }
        .sdots a {
          display: flex; align-items: center; justify-content: flex-end; gap: .6rem;
          padding: .3rem .2rem; text-decoration: none;
        }
        .sdots i {
          width: 12px; height: 12px; border-radius: 50%;
          background: var(--bone); border: 2px solid var(--coffee);
          transition: transform .3s, background .3s;
        }
        .sdots a.on i { background: var(--gold); transform: scale(1.4); }
        .sdots a:hover i, .sdots a:focus-visible i { transform: scale(1.3); }
        .sdots a:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; border-radius: 999px; }
        .sdots .lbl {
          background: var(--coffee); color: var(--bone); font-size: .8rem;
          padding: .2rem .65rem; border-radius: 999px; white-space: nowrap;
          opacity: 0; transform: translateX(6px); pointer-events: none;
          transition: opacity .25s, transform .25s;
        }
        .sdots a:hover .lbl, .sdots a:focus-visible .lbl { opacity: 1; transform: none; }

        @media (min-width: 900px) { .sdots { display: flex; } }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          .sdots i, .sdots .lbl { transition: none; }
        }
      `}</style>

      <ul className="sdots" aria-label="Secciones de la página">
        {items.map(([id, label]) => (
          <li key={id}>
            <a
              href={'#' + id}
              className={active === id ? 'on' : ''}
              aria-label={label}
              aria-current={active === id ? 'true' : undefined}
            >
              <span className="lbl">{label}</span>
              <i />
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}