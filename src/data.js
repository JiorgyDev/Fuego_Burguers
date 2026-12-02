export const MONEDA = 'Bs'
export const money = n => `${MONEDA} ${n.toFixed(2)}`

// Categorías y su ícono. Si cambias una categoría, cámbiala SOLO aquí:
// el sitio (App.jsx) y las comandas (Comanda.jsx) leen esta lista.
export const CAT_ICONS = [
  ['Hamburguesas', '🍔'],
  ['Combos', '🍟'],
  ['Acompañamientos', '🧅'],
  ['Bebidas', '🥤'],
  ['Extras', '🧀'],
]
export const CATS = CAT_ICONS.map(([c]) => c)

// Sin fotos: cada producto usa un emoji. Cuando tengas fotos, agrega un campo
// `img: '/fotos/clasica.jpg'` y avísame para mostrarlo en la tarjeta.
// `top: true` muestra la etiqueta "Destacado".
// Precios de ejemplo: ajústalos a los tuyos.
export const PRODUCTS = [
  // Hamburguesas
  {
    id: 1,
    cat: 'Hamburguesas',
    name: 'Fuego Clásica',
    desc: 'Carne de res, queso cheddar, lechuga, tomate, cebolla y salsa de la casa.',
    price: 25,
    emoji: '🍔',
    top: true,
  },
  {
    id: 2,
    cat: 'Hamburguesas',
    name: 'Doble Fuego',
    desc: 'Doble carne, doble queso, pepinillos y salsa de la casa.',
    price: 35,
    emoji: '🍔',
    top: true,
  },
  {
    id: 3,
    cat: 'Hamburguesas',
    name: 'Infierno Picante',
    desc: 'Carne, jalapeños, queso pepper jack, cebolla caramelizada y salsa picante.',
    price: 32,
    emoji: '🌶️',
  },
  {
    id: 4,
    cat: 'Hamburguesas',
    name: 'Bacon BBQ',
    desc: 'Carne, tocino crocante, aros de cebolla y salsa BBQ ahumada.',
    price: 34,
    emoji: '🥓',
  },
  {
    id: 5,
    cat: 'Hamburguesas',
    name: 'Pollo Crispy',
    desc: 'Pechuga de pollo crocante, lechuga, tomate y mayonesa.',
    price: 28,
    emoji: '🍗',
  },
  {
    id: 6,
    cat: 'Hamburguesas',
    name: 'Hawaiana',
    desc: 'Carne, piña a la plancha, jamón y queso fundido.',
    price: 30,
    emoji: '🍍',
  },
  {
    id: 7,
    cat: 'Hamburguesas',
    name: 'Veggie',
    desc: 'Medallón vegetal, queso, lechuga, tomate y salsa de la casa.',
    price: 27,
    emoji: '🥬',
  },

  // Combos (hamburguesa + papas + bebida)
  {
    id: 8,
    cat: 'Combos',
    name: 'Combo Clásica',
    desc: 'Fuego Clásica + papas fritas + gaseosa personal.',
    price: 38,
    emoji: '🍟',
  },
  {
    id: 9,
    cat: 'Combos',
    name: 'Combo Doble Fuego',
    desc: 'Doble Fuego + papas fritas + gaseosa personal.',
    price: 48,
    emoji: '🍟',
    top: true,
  },
  {
    id: 10,
    cat: 'Combos',
    name: 'Combo Pollo Crispy',
    desc: 'Pollo Crispy + papas fritas + gaseosa personal.',
    price: 41,
    emoji: '🍟',
  },
  {
    id: 11,
    cat: 'Combos',
    name: 'Combo Infierno',
    desc: 'Infierno Picante + papas fritas + gaseosa personal.',
    price: 45,
    emoji: '🍟',
  },

  // Acompañamientos
  {
    id: 12,
    cat: 'Acompañamientos',
    name: 'Papas fritas',
    desc: 'Porción de papas fritas doradas y crocantes.',
    price: 12,
    emoji: '🍟',
  },
  {
    id: 13,
    cat: 'Acompañamientos',
    name: 'Papas con queso',
    desc: 'Papas fritas bañadas en salsa de queso cheddar.',
    price: 16,
    emoji: '🧀',
  },
  {
    id: 14,
    cat: 'Acompañamientos',
    name: 'Aros de cebolla',
    desc: 'Aros de cebolla apanados con salsa de la casa.',
    price: 14,
    emoji: '🧅',
  },
  {
    id: 15,
    cat: 'Acompañamientos',
    name: 'Nuggets x6',
    desc: 'Seis nuggets de pollo con salsa a elección.',
    price: 15,
    emoji: '🍗',
  },

  // Bebidas
  {
    id: 16,
    cat: 'Bebidas',
    name: 'Gaseosa personal',
    desc: 'Gaseosa bien fría, porción personal.',
    price: 8,
    emoji: '🥤',
  },
  {
    id: 17,
    cat: 'Bebidas',
    name: 'Limonada',
    desc: 'Limonada natural con hielo.',
    price: 10,
    emoji: '🍋',
  },
  {
    id: 18,
    cat: 'Bebidas',
    name: 'Jugo natural',
    desc: 'Jugo de fruta de temporada.',
    price: 10,
    emoji: '🧃',
  },
  {
    id: 19,
    cat: 'Bebidas',
    name: 'Té helado',
    desc: 'Té helado de durazno.',
    price: 9,
    emoji: '🧊',
  },
  {
    id: 20,
    cat: 'Bebidas',
    name: 'Agua',
    desc: 'Botella de agua sin gas.',
    price: 5,
    emoji: '💧',
  },

  // Extras
  {
    id: 21,
    cat: 'Extras',
    name: 'Queso extra',
    desc: 'Una lámina extra de queso cheddar.',
    price: 3,
    emoji: '🧀',
  },
  {
    id: 22,
    cat: 'Extras',
    name: 'Tocino extra',
    desc: 'Porción extra de tocino crocante.',
    price: 5,
    emoji: '🥓',
  },
  {
    id: 23,
    cat: 'Extras',
    name: 'Huevo frito',
    desc: 'Huevo frito para tu hamburguesa.',
    price: 3,
    emoji: '🍳',
  },
  {
    id: 24,
    cat: 'Extras',
    name: 'Carne extra',
    desc: 'Medallón de carne adicional.',
    price: 12,
    emoji: '🍖',
  },
  {
    id: 25,
    cat: 'Extras',
    name: 'Salsa extra',
    desc: 'Salsa de la casa, BBQ o picante.',
    price: 2,
    emoji: '🥫',
  },
]

export const PROMOS = [
  {
    t: '¡Bienvenido a Fuego!',
    d: 'Aquí irán tus promociones reales, con su fecha de vigencia.',
  },
  {
    t: 'Novedad de ejemplo',
    d: 'Aquí se anunciarán hamburguesas nuevas y eventos.',
  },
  {
    t: 'Combo del día',
    d: 'Edita este texto en data.js para anunciar el combo o descuento del día.',
  },
]