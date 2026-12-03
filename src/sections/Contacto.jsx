import { motion, useReducedMotion } from 'framer-motion'
import { Words, Weave, EASE } from '../components/motion'

/* ── Datos del local: edítalos aquí ──
   Lo que dejes vacío se muestra como "por definir".
   whatsapp: solo números con código de país, ej. '59170000000'
   instagram: usuario con o sin @, ej. '@fuegohamburguesas'
   mapUrl: la URL del "Insertar un mapa" de Google Maps (la que va en src="...") */
const INFO = {
  direccion: 'San pedro',
  horario: '17:00 a 22:00',
  whatsapp: '75246613',
  instagram: '',
  mapUrl: '',
}

function filas(info) {
  const wa = info.whatsapp.replace(/\D/g, '')
  const ig = info.instagram.replace('@', '').trim()
  return [
    { e: '📍', label: 'Dirección: ', value: info.direccion },
    { e: '⏰', label: 'Horario ', value: info.horario },
    {
      e: '💬',
      label: 'WhatsApp ',
      value: info.whatsapp,
      href: wa ? `https://wa.me/${wa}` : '',
    },
    // {
    //   e: '📷',
    //   label: 'Instagram',
    //   value: ig ? '@' + ig : '',
    //   href: ig ? `https://instagram.com/${ig}` : '',
    // },
  ]
}

export default function Contacto({ info = INFO }) {
  const reduce = useReducedMotion()

  return (
    <section id="contacto">
      {/* `about` es la clase de dos columnas que ya tienes en App.jsx */}
      <div className="wrap about">
        <div>
          <Words text="Ubicación y contacto" />
          <ul className="ct-list">
            {filas(info).map((r, i) => (
              <motion.li
                key={r.label}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: i * 0.09, ease: EASE }}
              >
                <span className="ct-ico" aria-hidden="true">
                  {r.e}
                </span>
                <div>
                  <small>{r.label}</small>
                  {!r.value ? (
                    <span className="v ct-pend">Por definir</span>
                  ) : r.href ? (
                    <a
                      className="v"
                      href={r.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {r.value}
                    </a>
                  ) : (
                    <span className="v">{r.value}</span>
                  )}
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* El mapa se descubre de arriba hacia abajo al entrar en pantalla */}
        <motion.div
          className={'ct-map' + (info.mapUrl ? ' live' : '')}
          initial={reduce ? false : { clipPath: 'inset(0 0 100% 0 round 16px)' }}
          whileInView={{ clipPath: 'inset(0 0 0% 0 round 16px)' }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          {info.mapUrl ? (
            <iframe
              title="Mapa del local"
              src={info.mapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          ) : (
            <span>
              🗺️ Aquí irá el mapa de tu local.
              <br />
              <small>Pega la URL del mapa en `mapUrl` y se activa.</small>
            </span>
          )}
        </motion.div>
      </div>
    </section>
  )
}

/* Pie de página: la franja de colores se dibuja al llegar al final, no al cargar la página. */
export function Footer() {
  return (
    <>
      <Weave sm onView delay={0} />
      <footer>
        © {new Date().getFullYear()} Fuego Hamburguesas <br /> JiorgyDev
      </footer>
    </>
  )
}