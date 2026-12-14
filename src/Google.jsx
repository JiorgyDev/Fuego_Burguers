import { useState, useEffect, useRef } from 'react'
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getDoc, writeBatch, serverTimestamp } from 'firebase/firestore'
import { auth, db, roleOf } from './fb'
import { hoyBO } from './Cumple'

// Botón: si la cuenta ya tiene datos entra directo; si es nueva, pide completarlos
export function GoogleBoton({ onDone, onNuevo, onError }) {
 const entrar = async () => {
  onError('')
  try {
   const { user } = await signInWithPopup(auth, new GoogleAuthProvider())
   const d = await getDoc(doc(db, 'users', user.uid))
   if (d.exists() || roleOf(user.email) !== 'Cliente') onDone(roleOf(user.email))
   else onNuevo(user)
  } catch (x) {
   if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(x.code)) return
   console.error(x)
   onError('No se pudo ingresar con Google. Abre la web en Chrome o Safari e inténtalo.')
  }
 }

 return (
  <button type="button" className="btn" onClick={entrar}>
   Continuar con Google
  </button>
 )
}

export function CompletarDatos({ user, onDone, onCancelar }) {
 const partes = (user.displayName || '').trim().split(/\s+/),
  corte = partes.length > 2 ? partes.length - 2 : 1
 const [f, setF] = useState({
   nombres: partes.slice(0, corte).join(' '),
   apellidos: partes.slice(corte).join(' '),
   cumple: '',
   telefono: '',
   usuario: '',
  }),
  [err, setErr] = useState(''),
  [busy, setBusy] = useState(false)
 const hecho = useRef(false),
  espera = useRef(null)

 // Si cierra la ventana sin terminar, se cierra la sesión para que no quede a medias
 useEffect(() => {
  clearTimeout(espera.current)
  return () => {
   espera.current = setTimeout(() => !hecho.current && signOut(auth), 0)
  }
 }, [])

 const guardar = async e => {
  e.preventDefault()
  const nombres = f.nombres.trim(),
   apellidos = f.apellidos.trim(),
   telefono = f.telefono.trim(),
   usuario = f.usuario.trim().toLowerCase()
  if (nombres.length < 2 || apellidos.length < 2)
   return setErr('Escribe tus nombres y apellidos.')
  if (!f.cumple || f.cumple < '1920-01-01' || f.cumple >= hoyBO())
   return setErr('Revisa tu fecha de nacimiento.')
  if (!/^[0-9+ ]{7,15}$/.test(telefono)) return setErr('Escribe tu teléfono.')
  if (!/^[a-z0-9._]{3,20}$/.test(usuario))
   return setErr('Usuario: 3 a 20 letras, números, punto o guion bajo.')
  setErr('')
  setBusy(true)
  try {
   const ref = doc(db, 'usernames', usuario)
   if ((await getDoc(ref)).exists()) {
    setBusy(false)
    return setErr('Ese usuario ya existe. Elige otro.')
   }
   const b = writeBatch(db)
   b.set(ref, { uid: user.uid, email: user.email })
   b.set(doc(db, 'users', user.uid), {
    nombres,
    apellidos,
    nombre: `${nombres} ${apellidos}`,
    usuario,
    cumple: f.cumple,
    telefono,
    email: user.email,
    rol: 'cliente',
    activo: true,
    creado: serverTimestamp(),
   })
   await b.commit()
   hecho.current = true
   onDone('Cliente')
  } catch (x) {
   console.error(x)
   setErr('No se pudo guardar. Inténtalo de nuevo.')
   setBusy(false)
  }
 }

 const campo = (k, titulo, extra) => (
  <label>
   {titulo}
   <input value={f[k]} onChange={e => setF(s => ({ ...s, [k]: e.target.value }))} {...extra} />
  </label>
 )

 return (
  <form className="lg" onSubmit={guardar} noValidate>
   <h3>Completa tus datos</h3>
   {campo('nombres', 'Nombres')}
   {campo('apellidos', 'Apellidos')}
   {campo('cumple', 'Fecha de nacimiento', { type: 'date', max: hoyBO() })}
   {campo('telefono', 'Teléfono (WhatsApp)', { type: 'tel', maxLength: 15 })}
   {campo('usuario', 'Usuario', { autoCapitalize: 'none', maxLength: 20 })}
   {err && (
    <p className="lg-err" role="alert">
     {err}
    </p>
   )}
   <button type="submit" className="btn red" disabled={busy}>
    {busy ? 'Guardando…' : 'Terminar registro'}
   </button>
   <button type="button" className="lg-link" onClick={onCancelar}>
    Cancelar
   </button>
  </form>
 )
}