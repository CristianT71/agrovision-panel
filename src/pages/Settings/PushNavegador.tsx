import { useState } from 'react'
import Toggle from '../../components/Toggle/Toggle'
import { pedirPermisoNavegador, permisoNavegador } from '../../utils/avisoNavegador'
import { Fila } from './SettingsUI'

const NOTAS = {
  granted: 'Aparecen en tu computador cuando llega un aviso nuevo y el panel está abierto',
  default: 'Al activarlo, el navegador te pedirá permiso',
  denied: 'El navegador tiene bloqueados los avisos de esta página: permítelos desde el candado de la barra de direcciones',
  'no-disponible': 'Este navegador no admite avisos',
}

export default function PushNavegador({ activo, onChange }: { activo: boolean; onChange: (v: boolean) => void }) {
  const [permiso, setPermiso] = useState(permisoNavegador)

  const cambiar = async (nuevo: boolean) => {
    onChange(nuevo)
    if (nuevo) setPermiso(await pedirPermisoNavegador())
  }

  return (
    <>
      <Fila etiqueta="Notificaciones push (navegador)" nota={NOTAS[permiso]}>
        <Toggle activo={activo} onChange={(v) => void cambiar(v)} etiqueta="Notificaciones push" />
      </Fila>
      {/* Encendido de antes, pero este navegador aún no ha dado permiso */}
      {activo && permiso === 'default' && (
        <button
          type="button"
          onClick={() => void pedirPermisoNavegador().then(setPermiso)}
          className="text-sm font-medium text-agro-green hover:underline"
        >
          Permitir avisos en este navegador
        </button>
      )}
    </>
  )
}
