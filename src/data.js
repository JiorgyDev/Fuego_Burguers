import qrPago from './assets/qr-pago.png'

export const MONEDA = 'Bs'
export const money = n => `${MONEDA} ${n.toFixed(2)}`

// Categorías y su ícono. Si cambias una categoría, cámbiala SOLO aquí:
// el sitio (App.jsx) y las comandas (Comanda.jsx) leen esta lista.
export const CAT_ICONS = [
  ['Promos', '🔥'],
  ['Hamburguesas', '🍔'],
  ['Salchipapas', '🍟'],
  ['Lomito', '🥖'],
  ['Pollo', '🍗'],
  ['Bebidas', '🥤'],
  ['Extras', '🧀'],
]
export const CATS = CAT_ICONS.map(([c]) => c)

// Sin fotos: cada producto usa un emoji. Cuando tengas fotos, agrega un campo
// `img: '/fotos/clasica.jpg'` y avísame para mostrarlo en la tarjeta.
// `top: true` muestra la etiqueta "Destacado".
// OJO: los precios de Fingers y Bebidas no aparecen en las imágenes del menú;
// son de ejemplo, ajústalos a los tuyos.
export const PRODUCTS = [
  // Promos
  {
    id: 1,
    cat: 'Promos',
    name: 'Combo 2x1 Burger Simple',
    desc: 'Dos Burger Simple por el precio de una: pan, tomate, queso mozzarella, carne y lechuga. Válido solo los martes.',
    price: 25,
    emoji: '🔥',
    top: true,
  },

  // Hamburguesas
  {
    id: 2,
    cat: 'Hamburguesas',
    name: 'Burger Clásica',
    desc: 'Pan, tomate, queso mozzarella, carne y lechuga. Con papas fritas. Simplemente deliciosa.',
    price: 21,
    emoji: '🍔',
    top: true,
  },
  {
    id: 3,
    cat: 'Hamburguesas',
    name: 'Burger Doble',
    desc: 'Pan, tomate, queso mozzarella, doble carne y lechuga. Con papas fritas. Más carne, más sabor.',
    price: 31,
    emoji: '🍔',
    top: true,
  },
  {
    id: 4,
    cat: 'Hamburguesas',
    name: 'Burger BBQ',
    desc: 'Pan, salsa BBQ, tocino, queso cheddar, carne y lechuga. Con papas fritas. El sabor ahumado perfecto.',
    price: 27,
    emoji: '🥓',
  },
  {
    id: 5,
    cat: 'Hamburguesas',
    name: 'Burger Hawaiana',
    desc: 'Pan, salsa especial, piña, jamón, queso mozzarella, carne y lechuga. Con papas fritas. Sabor tropical en cada bocado.',
    price: 27,
    emoji: '🍍',
  },
  {
    id: 6,
    cat: 'Hamburguesas',
    name: 'Burger Especial',
    desc: 'Pan, salsa miel y mostaza, tocino, huevo, carne y lechuga. Con papas fritas. Un sabor inigualable.',
    price: 28,
    emoji: '🍳',
  },
  {
    id: 7,
    cat: 'Hamburguesas',
    name: 'Salchiburger',
    desc: 'Pan, tomate, queso mozzarella, carne y lechuga, acompañada de salchipapa.',
    price: 29,
    emoji: '🌭',
  },

  // Salchipapas
  {
    id: 8,
    cat: 'Salchipapas',
    name: 'Salchipapa',
    desc: 'Papas, salchicha, salsas y queso rallado. La combinación perfecta.',
    price: 22,
    emoji: '🍟',
  },
  {
    id: 9,
    cat: 'Salchipapas',
    name: 'Salchi Carne',
    desc: 'Carne de 120 grs, salchicha y papas, acompañado de aderezos.',
    price: 30,
    emoji: '🍟',
  },

  // Lomito
  {
    id: 10,
    cat: 'Lomito',
    name: 'Lomito',
    desc: 'Pan, queso y carne de 120 grs. Acompañado con papas.',
    price: 25,
    emoji: '🥖',
  },

  // Pollo
  {
    id: 11,
    cat: 'Pollo',
    name: 'Alitas x6',
    desc: 'Seis alitas de pollo. Puro sabor.',
    price: 28,
    emoji: '🍗',
  },
  {
    id: 12,
    cat: 'Pollo',
    name: 'Alitas x12',
    desc: 'Doce alitas de pollo. Puro sabor.',
    price: 52,
    emoji: '🍗',
  },
  {
    id: 13,
    cat: 'Pollo',
    name: 'Alitas x24',
    desc: 'Veinticuatro alitas de pollo. Puro sabor.',
    price: 98,
    emoji: '🍗',
  },
  {
    id: 14,
    cat: 'Pollo',
    name: 'Fingers x6',
    desc: 'Tiras de pollo empanizadas',
    price: 28,
    emoji: '🍗',
  },
  {
    id: 15,
    cat: 'Pollo',
    name: 'Fingers x12',
    desc: 'Tiras de pollo empanizadas',
    price: 52,
    emoji: '🍗',
  },
  {
    id: 16,
    cat: 'Pollo',
    name: 'Fingers x24',
    desc: 'Tiras de pollo empanizadas',
    price: 98,
    emoji: '🍗',
  },

  // Bebidas
  {
    id: 17,
    cat: 'Bebidas',
    name: 'Gaseosa 300ml',
    desc: 'El complemento ideal.',
    price: 5,
    emoji: '🥤',
    img: '/fotos/gaseosa300ml.png',
  },
  {
    id: 18,
    cat: 'Bebidas',
    name: 'Gaseosa popular',
    desc: 'El complemento ideal.',
    price: 8,
    emoji: '🥤',
  },
  {
    id: 19,
    cat: 'Bebidas',
    name: 'Gaseosa 500ml',
    desc: 'El complemento ideal.',
    price: 10,
    emoji: '🥤',
    img: '/fotos/gaseosa500ml.png'
  },
  {
    id: 20,
    cat: 'Bebidas',
    name: 'Gaseosa 2lts.',
    desc: 'El complemento ideal.',
    price: 20,
    emoji: '💧',
    img: '/fotos/gaseosa2lts.png'
  },

  // Extras
  {
    id: 21,
    cat: 'Extras',
    name: 'Carne extra',
    desc: 'Medallón de carne adicional.',
    price: 10,
    emoji: '🍖',
    img: '/fotos/burguer.png'
  },
  {
    id: 22,
    cat: 'Extras',
    name: 'Piña extra',
    desc: 'Piña a la plancha para tu hamburguesa.',
    price: 5,
    emoji: '🍍',
    img: '/fotos/piña.jpg'
  },
  {
    id: 23,
    cat: 'Extras',
    name: 'Tocino extra',
    desc: 'Porción extra de tocino crocante.',
    price: 4,
    emoji: '🥓',
    img: '/fotos/tocino.jpg'
  },
  {
    id: 24,
    cat: 'Extras',
    name: 'Huevo extra',
    desc: 'Huevo frito para tu hamburguesa.',
    price: 3,
    emoji: '🍳',
    img: '/fotos/huevo.jpg'
  },
  {
    id: 25,
    cat: 'Extras',
    name: 'Papas extra',
    desc: 'Porción de papas fritas doradas y crocantes.',
    price: 12,
    emoji: '🍟',
    img: '/fotos/papas.png'
    
  },
    {
    id: 26,
    cat: 'Bebidas',
    name: 'Gaseosa personal',
    desc: 'El complemento ideal. Retornable: se consume en el local.',
    price: 3,
    emoji: '🥤',
  },
]

export const PROMOS = [
  {
    t: 'Combo 2x1 Burger Simple',
    d: 'Solo los martes: dos Burger Simple por 25 Bs. Pan, tomate, queso mozzarella, carne y lechuga.',
  },
  // {
  //   t: 'Alitas para compartir',
  //   d: 'Elige 6, 12 o 24 alitas. Puro sabor.',
  // },
  // {
  //   t: 'El sabor que te encanta',
  //   d: 'Arma tu burger a tu gusto con extras: carne, piña, tocino, huevo y papas.',
  // },
]

// Productos que solo se venden los martes (el Combo 2x1 es el id 1)
export const soloMartes = p => p.id === 1 || /2x1/i.test(p.name || '')

// ¿Hoy es martes en Bolivia? (usa la hora de La Paz, no la del celular del cliente)
export const esMartes = () =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    timeZone: 'America/La_Paz',
  }).format(new Date()) === 'Tuesday'

// Pago con QR: la imagen está en src/assets/qr-pago.png (se importa arriba).
// "titular" es el nombre que verá el cliente debajo del QR.
export const PAGO = { qr: qrPago, titular: 'Fuego Burger' }