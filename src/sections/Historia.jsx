import { useRef, useState } from 'react'
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion'
import { EASE } from '../components/motion'

// Texto provisional: reemplázalo por tu historia real.
// Cada capítulo ocupa una pantalla de scroll mientras la escena queda fija.
const CAPITULOS = [
  {
    t: 'Todo empieza con el fuego',
    d: 'Antes de la carne y el pan, está la parrilla. La encendemos temprano para que esté en su punto cuando llegues.',
    e: '🔥',
  },
  {
    t: 'Carne que se hace al momento',
    d: 'Nada precocinado. Cada medallón toca la plancha cuando haces tu pedido y sale jugoso, con la costra justa.',
    e: '🥩',
  },
  {
    t: 'Pan fresco y salsas de la casa',
    d: 'El pan se tuesta en la misma plancha y las salsas se preparan aquí. Esa es la diferencia que notas en el primer bocado.',
    e: '🍔',
  },
  {
    t: 'Y a la mesa',
    d: 'Papas calientes, algo frío para tomar y una hamburguesa que llega al plato todavía humeante.',
    e: '🍟',
  },
]
const N = CAPITULOS.length

// Un color de fondo por capítulo, siempre dentro de la paleta Fuego.
const FONDOS = ['#1c1210', '#3a120a', '#8f1d14', '#2a1710']

export default function Historia() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)

  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  // Capítulo activo según el avance del scroll dentro de la sección
  useMotionValueEvent(p, 'change', v => {
    const n = Math.min(N - 1, Math.max(0, Math.floor(v * N)))
    setI(c => (c === n ? c : n))
  })

  const bg = useTransform(p, [0, 0.34, 0.67, 1], FONDOS)
  const scale = useTransform(p, [0, 1], [0.82, 1.1])
  const rot = useTransform(p, [0, 1], [-10, 10])
  const ringRot = useTransform(p, [0, 1], [0, 160])
  const glowY = useTransform(p, [0, 1], [60, -60])
  const barra = useTransform(p, [0, 1], [0, 1])

  const c = CAPITULOS[i]

  return (
    <section
      id="nosotros"
      ref={ref}
      style={{ padding: 0, height: `${N * 100}svh`, position: 'relative' }}
    >
      <style>{`
        .hist-stick {
          position: sticky;
          top: 0;
          height: 100svh;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1.1fr 1fr;
          align-items: center;
          gap: 2rem;
          padding: 4.5rem max(1.25rem, calc((100vw - 1100px) / 2)) 2rem;
          color: var(--bone);
        }
        .hist-text { position: relative; z-index: 1; }
        .hist-text h2 {
          color: var(--bone);
          font-size: clamp(2.2rem, 6vw, 4.6rem);
          margin-bottom: 1.2rem;
        }
        .hist-text p {
          max-width: 30rem;
          font-size: clamp(1rem, 2.2vw, 1.2rem);
          opacity: .85;
        }
        .hist-copy { min-height: 15rem; }
        .hist-steps { display: flex; gap: .5rem; margin-top: 2rem; max-width: 20rem; }
        .hist-steps button {
          flex: 1; height: 28px; background: none; padding: 0; position: relative;
        }
        .hist-steps button::after {
          content: ''; position: absolute; left: 0; right: 0; top: 12px; height: 3px;
          border-radius: 3px; background: #fff4e633; transition: background .3s;
        }
        .hist-steps button.on::after { background: var(--gold); }
        .hist-visual {
          position: relative; z-index: 1; justify-self: center;
          width: min(100%, 420px); aspect-ratio: 1;
          display: grid; place-items: center;
        }
        .hist-disc {
          position: absolute; inset: 8%; border-radius: 50%;
          background: radial-gradient(circle at 50% 35%, #f77f00 0%, #d62828 60%, #8f1d14 100%);
          box-shadow: 0 0 80px #f77f0040;
        }
        .hist-ring {
          position: absolute; inset: 0; border-radius: 50%;
          border: 2px dashed #fff4e655;
        }
        .hist-emoji { position: relative; font-size: clamp(6rem, 22vw, 11rem); line-height: 1; }
        .hist-glow {
          position: absolute; width: 70vw; height: 70vw; right: -20%; top: -10%;
          border-radius: 50%; background: radial-gradient(circle, #f77f0040, transparent 65%);
          pointer-events: none;
        }
        @media (max-width: 720px) {
          .hist-stick {
            grid-template-columns: 1fr; align-content: center; gap: .5rem;
            padding-top: 5rem;
          }
          .hist-visual { order: -1; width: min(52vw, 230px); }
          .hist-copy { min-height: 13rem; }
        }
      `}</style>

      <motion.div className="hist-stick" style={{ background: bg }}>
        <motion.div
          className="hist-glow"
          aria-hidden="true"
          style={{ y: reduce ? 0 : glowY }}
        />

        <div className="hist-text">
          <div className="hist-copy" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={i}
                initial={{ opacity: 0, y: reduce ? 0 : 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -30 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <h2>{c.t}</h2>
                <p>{c.d}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* un tramo por capítulo; tocar uno lleva a ese punto del scroll */}
          <div className="hist-steps" role="group" aria-label="Capítulos de la historia">
            {CAPITULOS.map((x, k) => (
              <button
                key={x.t}
                className={k <= i ? 'on' : ''}
                aria-label={x.t}
                aria-current={k === i}
                onClick={() => {
                  const el = ref.current
                  if (!el) return
                  const top = el.offsetTop
                  const span = el.offsetHeight - window.innerHeight
                  window.scrollTo({
                    top: top + (span * (k + 0.5)) / N,
                    behavior: reduce ? 'auto' : 'smooth',
                  })
                }}
              />
            ))}
          </div>
        </div>

        <div className="hist-visual" aria-hidden="true">
          <motion.div
            className="hist-ring"
            style={{ rotate: reduce ? 0 : ringRot }}
          />
          <motion.div
            className="hist-disc"
            style={{ scale: reduce ? 1 : scale, rotate: reduce ? 0 : rot }}
          />
          <AnimatePresence mode="wait">
            <motion.span
              key={i}
              className="hist-emoji"
              initial={{ opacity: 0, scale: reduce ? 1 : 0.6, rotate: reduce ? 0 : -18 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.7, rotate: reduce ? 0 : 18 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              {c.e}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* barra fina de avance de este capítulo largo, pegada al borde inferior */}
        <motion.div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: 'var(--gold)',
            transformOrigin: '0 50%',
            scaleX: barra,
          }}
        />
      </motion.div>
    </section>
  )
}