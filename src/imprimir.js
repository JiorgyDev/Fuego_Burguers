// Imprime un ticket de cocina (sin precios) con la impresora que elijas en el diálogo del navegador.
// Sirve igual para la Epson L3250 de pruebas y para una térmica de 80 mm más adelante.
//
// imprimirCocina({
//   titulo: 'MESA 4',            // "MESA 4" o "WEB #4821"
//   sub: 'Recoger · Ana',        // opcional: línea pequeña bajo el título
//   items: [{ cant: 1, desc: 'Bacon BBQ', nota: 'sin cebolla' }],
// })

const esc = t =>
 String(t ?? '').replace(
  /[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
 )

export function imprimirCocina({ titulo, sub = '', items = [] }) {
 const hora = new Date().toLocaleTimeString('es-BO', {
  hour: '2-digit',
  minute: '2-digit',
 })

 const filas = items
  .map(
   i => `
   <div class="it"><b>${esc(i.cant)}×</b> ${esc(i.desc)}</div>
   ${i.nota ? `<div class="nota">→ ${esc(i.nota)}</div>` : ''}`
  )
  .join('')

 const html = `<!doctype html><html><head><meta charset="utf-8">
 <title>Ticket cocina</title>
 <style>
  @page { margin: 6mm; }
  body { font-family: Arial, sans-serif; width: 72mm; margin: 0; color: #000; }
  h1 { font-size: 26px; margin: 0; }
  .sub { font-size: 14px; margin-top: 2px; }
  .hora { font-size: 14px; }
  hr { border: 0; border-top: 2px dashed #000; margin: 8px 0; }
  .it { font-size: 20px; margin: 6px 0 0; }
  .nota { font-size: 16px; margin-left: 14px; }
 </style></head><body>
  <h1>${esc(titulo)}</h1>
  ${sub ? `<div class="sub">${esc(sub)}</div>` : ''}
  <div class="hora">${hora}</div>
  <hr>
  ${filas || '<div class="it">(sin productos)</div>'}
  <hr>
 </body></html>`

 // iframe oculto: así no se abre otra pestaña ni se tapa tu página
 const f = document.createElement('iframe')
 f.style.cssText =
  'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
 document.body.appendChild(f)
 const d = f.contentWindow.document
 d.open()
 d.write(html)
 d.close()
 setTimeout(() => {
  f.contentWindow.focus()
  f.contentWindow.print()
  setTimeout(() => f.remove(), 2000)
 }, 300)
}