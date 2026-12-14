import { useState } from 'react'
import {
 signInWithEmailAndPassword,
 createUserWithEmailAndPassword,
 deleteUser,
 sendPasswordResetEmail,
} from 'firebase/auth'
import { doc, getDoc, writeBatch, serverTimestamp } from 'firebase/firestore'
import { auth, db, roleOf } from './fb'
import { GoogleBoton, CompletarDatos } from './Google'
import './Login.css'

const VACIO = {
 nombres: '',
 apellidos: '',
 cumple: '',
 telefono: '',
 usuario: '',
 email: '',
 clave: '',
 clave2: '',
}

// Fecha de hoy en Bolivia (AAAA-MM-DD)
const hoy = () =>
 new Date().toLocaleDateString('sv-SE', { timeZone: 'America/La_Paz' })

const limpiar = t => t.trim().replace(/\s+/g, ' ')
const esNombre = t => /^[\p{L}\p{M}' .-]{2,40}$/u.test(limpiar(t))

function validarPaso1(f) {
 if (!esNombre(f.nombres)) return 'Escribe tus nombres (solo letras).'
 if (!esNombre(f.apellidos)) return 'Escribe tus apellidos (solo letras).'
 if (!f.cumple) return 'Elige tu fecha de nacimiento.'
 if (f.cumple < '1920-01-01' || f.cumple >= hoy())
  return 'Revisa tu fecha de nacimiento.'
 if (!/^[0-9+ ]{7,15}$/.test(f.telefono.trim()))
  return 'Escribe tu teléfono (7 a 15 dígitos).'
 return ''
}

function validarPaso2(f) {
 if (!/^[a-z0-9._]{3,20}$/.test(f.usuario.trim().toLowerCase()))
  return 'El usuario debe tener de 3 a 20 caracteres, sin espacios: letras, números, punto o guion bajo.'
 if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()))
  return 'Escribe un correo válido.'
 if (f.clave.length < 6) return 'La contraseña necesita 6 caracteres o más.'
 if (f.clave !== f.clave2) return 'Las contraseñas no coinciden.'
 return ''
}

const traducir = (x, ingresar) =>
 ({
  'usuario-existe': 'Ese usuario ya existe. Elige otro.',
  'auth/weak-password': 'La contraseña necesita 6 caracteres o más.',
  'auth/email-already-in-use': 'Ese correo ya tiene cuenta.',
  'auth/invalid-email': 'El correo no es válido.',
  'auth/too-many-requests':
   'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet.',
  'permission-denied': ingresar
   ? 'No se pudo buscar el usuario. Ingresa con tu correo.'
   : 'No se pudo guardar tu cuenta. Inténtalo más tarde.',
 }[x.code] ||
 (ingresar
  ? 'Usuario/correo o contraseña incorrectos.'
  : 'No se pudo crear la cuenta.'))

// soloIngreso: en el panel del personal no se muestra "Crear cuenta", solo ingresar
export default function LoginForm({ onDone, soloIngreso = false }) {
 const [m, setM] = useState('in'),
  [paso, setPaso] = useState(1),
  [f, setF] = useState(VACIO),
  [id, setId] = useState(''), // correo o usuario al ingresar
  [pass, setPass] = useState(''),
  [ver, setVer] = useState(false),
  [err, setErr] = useState(''),
  [ok, setOk] = useState(''),
  [google, setGoogle] = useState(null), // cuenta de Google nueva, sin datos
  [busy, setBusy] = useState(false)

 const ingresar = m === 'in'
 const set = k => e => setF(s => ({ ...s, [k]: e.target.value }))

 // Si lo escrito no tiene "@", es un nombre de usuario: buscamos su correo
 const resolverCorreo = async txt => {
  const t = txt.trim()
  if (t.includes('@')) return t
  const snap = await getDoc(doc(db, 'usernames', t.toLowerCase()))
  const correo = snap.exists() ? snap.data().email : ''
  if (!correo) throw { code: 'auth/user-not-found' }
  return correo
 }

 const entrar = async () => {
  const correo = await resolverCorreo(id)
  const r = await signInWithEmailAndPassword(auth, correo, pass)
  onDone(roleOf(r.user.email))
 }

 const registrar = async () => {
  const usuario = f.usuario.trim().toLowerCase(),
   email = f.email.trim().toLowerCase(),
   nombres = limpiar(f.nombres),
   apellidos = limpiar(f.apellidos)
  const ref = doc(db, 'usernames', usuario)
  if ((await getDoc(ref)).exists()) throw { code: 'usuario-existe' }

  const cred = await createUserWithEmailAndPassword(auth, email, f.clave)
  try {
   const b = writeBatch(db)
   b.set(ref, { uid: cred.user.uid, email })
   b.set(doc(db, 'users', cred.user.uid), {
    nombres,
    apellidos,
    nombre: `${nombres} ${apellidos}`,
    usuario,
    cumple: f.cumple,
    telefono: f.telefono.trim(),
    email,
    rol: 'cliente',
    activo: true,
    creado: serverTimestamp(),
   })
   await b.commit()
  } catch (x) {
   // No dejar una cuenta sin datos
   await deleteUser(cred.user).catch(() => {})
   throw x
  }
  onDone('Cliente')
 }

 // Envía al correo de la cuenta un enlace para crear una contraseña nueva
 const recuperar = async () => {
  setErr('')
  setOk('')
  if (!id.trim())
   return setErr('Escribe tu correo o usuario y vuelve a pulsar «¿Olvidaste tu contraseña?».')
  setBusy(true)
  try {
   const correo = await resolverCorreo(id)
   auth.languageCode = 'es'
   await sendPasswordResetEmail(auth, correo)
   // Se oculta parte del correo por seguridad
   const oculto = correo.replace(/^(.{1,2})[^@]*/, '$1***')
   setOk(`Si hay una cuenta con ${oculto}, le llegará un enlace. Revisa también la carpeta de spam.`)
  } catch (x) {
   setErr(
    x.code === 'auth/user-not-found'
     ? 'No encontramos ese usuario. Prueba con tu correo.'
     : x.code === 'auth/invalid-email' || x.code === 'auth/too-many-requests'
     ? traducir(x, true)
     : 'No se pudo enviar el correo. Inténtalo de nuevo.'
   )
  }
  setBusy(false)
 }

 const enviar = async e => {
  e.preventDefault()
  if (busy) return
  setErr('')
  setOk('')
  if (!ingresar) {
   const v = paso === 1 ? validarPaso1(f) : validarPaso2(f)
   if (v) return setErr(v)
   if (paso === 1) return setPaso(2)
  } else if (!id.trim() || !pass) {
   return setErr('Completa los dos campos.')
  }
  setBusy(true)
  try {
   await (ingresar ? entrar() : registrar())
  } catch (x) {
   console.error(x)
   setErr(traducir(x, ingresar))
  }
  setBusy(false)
 }

 const cambiarModo = () => {
  setM(ingresar ? 'up' : 'in')
  setPaso(1)
  setErr('')
  setOk('')
  setVer(false)
 }

 const sinMayus = {
  autoCapitalize: 'none',
  autoCorrect: 'off',
  spellCheck: false,
 }

 if (google)
  return (
   <CompletarDatos user={google} onDone={onDone} onCancelar={() => setGoogle(null)} />
  )

 return (
  <form className="lg" onSubmit={enviar} noValidate>
   <h3>{ingresar ? 'Ingresar' : 'Crear cuenta'}</h3>

   {!ingresar && (
    <div className="lg-pasos">
     <span className="on">1. Tus datos</span>
     <span className={paso === 2 ? 'on' : ''}>2. Tu cuenta</span>
    </div>
   )}

   {ingresar && (
    <>
     <label>
      Correo o usuario
      <input
       key="id"
       value={id}
       onChange={e => setId(e.target.value)}
       autoComplete="username"
       {...sinMayus}
      />
     </label>
     <label>
      Contraseña
      <input
       key="pass"
       type={ver ? 'text' : 'password'}
       value={pass}
       onChange={e => setPass(e.target.value)}
       autoComplete="current-password"
      />
     </label>
    </>
   )}

   {!ingresar && paso === 1 && (
    <>
     <label>
      Nombres
      <input
       key="nombres"
       value={f.nombres}
       onChange={set('nombres')}
       autoComplete="given-name"
       autoCapitalize="words"
       maxLength={40}
       placeholder="Ej. María Elena"
      />
     </label>
     <label>
      Apellidos
      <input
       key="apellidos"
       value={f.apellidos}
       onChange={set('apellidos')}
       autoComplete="family-name"
       autoCapitalize="words"
       maxLength={40}
       placeholder="Ej. Quispe Mamani"
      />
     </label>
     <label>
      Fecha de nacimiento
      <input
       key="cumple"
       type="date"
       value={f.cumple}
       onChange={set('cumple')}
       autoComplete="bday"
       min="1920-01-01"
       max={hoy()}
      />
     </label>
     <label>
      Teléfono (WhatsApp)
      <input
       key="telefono"
       type="tel"
       value={f.telefono}
       onChange={set('telefono')}
       autoComplete="tel"
       maxLength={15}
       placeholder="Ej. 71234567"
      />
     </label>
    </>
   )}

   {!ingresar && paso === 2 && (
    <>
     <label>
      Usuario
      <input
       key="usuario"
       value={f.usuario}
       onChange={set('usuario')}
       autoComplete="username"
       maxLength={20}
       placeholder="Ej. maria.q"
       {...sinMayus}
      />
     </label>
     <label>
      Correo
      <input
       key="email"
       type="email"
       value={f.email}
       onChange={set('email')}
       autoComplete="email"
       placeholder="correo@ejemplo.com"
       {...sinMayus}
      />
     </label>
     <label>
      Contraseña
      <input
       key="clave"
       type={ver ? 'text' : 'password'}
       value={f.clave}
       onChange={set('clave')}
       autoComplete="new-password"
       placeholder="Mínimo 6 caracteres"
      />
     </label>
     <label>
      Confirmar contraseña
      <input
       key="clave2"
       type={ver ? 'text' : 'password'}
       value={f.clave2}
       onChange={set('clave2')}
       autoComplete="new-password"
      />
     </label>
    </>
   )}

   {(ingresar || paso === 2) && (
    <label className="lg-ver">
     <input type="checkbox" checked={ver} onChange={() => setVer(v => !v)} />
     Mostrar contraseña
    </label>
   )}

   {err && (
    <p className="lg-err" role="alert">
     {err}
    </p>
   )}

   {ok && (
    <p className="lg-ok" role="status">
     {ok}
    </p>
   )}

   <button type="submit" className="btn red" disabled={busy}>
    {busy
     ? 'Un momento…'
     : ingresar
     ? 'Ingresar'
     : paso === 1
     ? 'Siguiente'
     : 'Crear cuenta'}
   </button>

   {!soloIngreso && (ingresar || paso === 1) && (
    <GoogleBoton onDone={onDone} onNuevo={setGoogle} onError={setErr} />
   )}

   {ingresar && (
    <button type="button" className="lg-link" disabled={busy} onClick={recuperar}>
     ¿Olvidaste tu contraseña?
    </button>
   )}

   {!ingresar && paso === 2 && (
    <button
     type="button"
     className="lg-link"
     disabled={busy}
     onClick={() => {
      setPaso(1)
      setErr('')
     }}
    >
     Volver a mis datos
    </button>
   )}

   {!soloIngreso && (
    <button type="button" className="lg-link" disabled={busy} onClick={cambiarModo}>
     {ingresar ? '¿No tienes cuenta? Créala' : 'Ya tengo cuenta'}
    </button>
   )}
  </form>
 )
}