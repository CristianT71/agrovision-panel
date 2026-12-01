import { useState, type FormEvent } from 'react'
import Marco from './Marco'
import { cuentaPublica, telefonoColombiano } from './cuenta'

// Página pública (agrovision.sbs/eliminar-cuenta): Google Play exige poder pedir el borrado sin
// reinstalar la app.
type Paso = 'telefono' | 'codigo' | 'listo'

const CAMPO = 'mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-base text-gray-900 outline-agro-green'
const BOTON = 'mt-5 w-full rounded-xl px-4 py-3 font-semibold text-white disabled:opacity-50'

export default function EliminarCuenta() {
  const [paso, setPaso] = useState<Paso>('telefono')
  const [telefono, setTelefono] = useState('')
  const [codigo, setCodigo] = useState('')
  const [confirmado, setConfirmado] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')

  async function enviar(evento: FormEvent, accion: () => Promise<unknown>, siguiente: Paso) {
    evento.preventDefault()
    setOcupado(true)
    setError('')
    try {
      await accion()
      setPaso(siguiente)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo salió mal.')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <Marco titulo="Eliminar mi cuenta">
      <p>
        Al eliminar tu cuenta se borran tu número, tu perfil, tus solicitudes con sus fotos y respuestas, y las
        detecciones que enviaste. <b className="text-gray-900">No se puede deshacer.</b> Lo guardado solo en tu celular
        se borra al desinstalar la app.
      </p>

      {paso === 'telefono' && (
        <form className="mt-6" onSubmit={(e) => enviar(e, () => cuentaPublica.pedirCodigo(telefonoColombiano(telefono)), 'codigo')}>
          <label className="font-medium text-gray-900" htmlFor="telefono">Número de celular de tu cuenta</label>
          <input
            id="telefono"
            className={CAMPO}
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="300 123 4567"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value.replace(/\D/g, '').slice(0, 10))}
          />
          <button className={`${BOTON} bg-agro-green`} disabled={ocupado || telefono.length !== 10}>
            {ocupado ? 'Enviando…' : 'Enviarme el código'}
          </button>
        </form>
      )}

      {paso === 'codigo' && (
        <form className="mt-6" onSubmit={(e) => enviar(e, () => cuentaPublica.eliminar(telefonoColombiano(telefono), codigo), 'listo')}>
          <label className="font-medium text-gray-900" htmlFor="codigo">Código de 6 números enviado al +57 {telefono}</label>
          <input
            id="codigo"
            className={CAMPO}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
          <label className="mt-4 flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={confirmado} onChange={(e) => setConfirmado(e.target.checked)} />
            <span>Entiendo que mi cuenta y mis datos se borran para siempre.</span>
          </label>
          <button className={`${BOTON} bg-red-600`} disabled={ocupado || codigo.length !== 6 || !confirmado}>
            {ocupado ? 'Eliminando…' : 'Eliminar mi cuenta'}
          </button>
        </form>
      )}

      {paso === 'listo' && (
        <p className="mt-6 rounded-xl bg-[#eef4f0] p-4 font-medium text-gray-900" role="status">
          Tu cuenta y tus datos fueron eliminados.
        </p>
      )}

      {error && <p className="mt-4 text-red-600" role="alert">{error}</p>}
    </Marco>
  )
}
