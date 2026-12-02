import { useState } from 'react'
import {
 signInWithEmailAndPassword,
 createUserWithEmailAndPassword,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db, roleOf } from './fb'

// soloIngreso: en el panel del personal no se muestra "Crear cuenta", solo ingresar
export default function LoginForm({ onDone, soloIngreso = false }) {
 const [m, setM] = useState('in'),
  [e, setE] = useState(''),
  [p, setP] = useState(''),
  [err, setErr] = useState(''),
  [busy, setBusy] = useState(false)

 // Si lo escrito no tiene "@", es un nombre de usuario: buscamos su correo en Firestore
 const resolverCorreo = async txt => {
  const t = txt.trim()
  if (t.includes('@')) return t
  const snap = await getDoc(doc(db, 'usernames', t.toLowerCase()))
  const correo = snap.exists() ? snap.data().email : ''
  if (!correo) throw { code: 'auth/user-not-found' }
  return correo
 }

 const go = async () => {
  setErr('')
  setBusy(true)
  try {
   let r
   if (m === 'in') {
    const correo = await resolverCorreo(e)
    r = await signInWithEmailAndPassword(auth, correo, p)
   } else {
    r = await createUserWithEmailAndPassword(auth, e.trim(), p)
   }
   onDone(roleOf(r.user.email))
  } catch (x) {
   setErr(
    x.code === 'auth/weak-password'
     ? 'La contraseña necesita 6 caracteres o más.'
     : x.code === 'auth/email-already-in-use'
     ? 'Ese correo ya tiene cuenta.'
     : x.code === 'auth/invalid-email'
     ? 'El correo no es válido.'
     : x.code === 'permission-denied'
     ? 'No se pudo buscar el usuario. Ingresa con tu correo.'
     : x.code === 'auth/too-many-requests'
     ? 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
     : m === 'in'
     ? 'Usuario/correo o contraseña incorrectos.'
     : 'No se pudo crear la cuenta.'
   )
  }
  setBusy(false)
 }

 const ingresar = m === 'in'

 return (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem' }}>
   <h3>{ingresar ? 'Ingresar' : 'Crear cuenta de cliente'}</h3>
   <input
    style={{ width: '100%' }}
    type={ingresar ? 'text' : 'email'}
    placeholder={ingresar ? 'Correo o nombre de usuario' : 'Correo electrónico'}
    aria-label={ingresar ? 'Correo o usuario' : 'Correo'}
    autoCapitalize="none"
    autoCorrect="off"
    spellCheck={false}
    value={e}
    onChange={x => setE(x.target.value)}
   />
   <input
    style={{ width: '100%' }}
    type="password"
    placeholder="Contraseña"
    aria-label="Contraseña"
    value={p}
    onChange={x => setP(x.target.value)}
    onKeyDown={x => x.key === 'Enter' && go()}
   />
   {err && (
    <p style={{ color: 'var(--red)', fontSize: '.9rem' }} role="alert">
     {err}
    </p>
   )}
   <button className="btn red" disabled={busy || !e || !p} onClick={go}>
    {busy ? 'Un momento…' : ingresar ? 'Ingresar' : 'Crear cuenta'}
   </button>
   {!soloIngreso && (
    <button
     style={{
      background: 'none',
      textDecoration: 'underline',
      color: 'inherit',
     }}
     onClick={() => {
      setM(ingresar ? 'up' : 'in')
      setErr('')
     }}
    >
     {ingresar ? '¿No tienes cuenta? Créala' : 'Ya tengo cuenta'}
    </button>
   )}
  </div>
 )
}