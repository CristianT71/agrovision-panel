import type { AjustesPersonalesAgronomo } from '../../api/ajustes/ajustes.service'
import { useAjustesPersonales } from './useAjustes'
import Toggle from '../../components/Toggle/Toggle'
import CorreoNotificaciones from './CorreoNotificaciones'
import { ZONAS_HORARIAS } from './opcionesAjustes'
import PushNavegador from './PushNavegador'
import InfoPlataforma from './InfoPlataforma'
import {
  EstadoAjustes,
  Fila,
  Selector,
  Subgrupo,
  Tarjeta,
} from './SettingsUI'

export default function SettingsAgronomo() {
  const { datos: ajustes, cargando, errorCarga, errorGuardado, cambiar, reintentar } =
    useAjustesPersonales<AjustesPersonalesAgronomo>()

  // Hasta que lleguen los ajustes (o si fallan) solo se muestra el estado, sin controles con valores inventados
  if (!ajustes) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold text-gray-900">Ajustes</h1>
        <p className="mt-1 text-sm text-gray-500">Preferencias de tu cuenta en AgroVisión</p>
        <EstadoAjustes
          cargando={cargando}
          errorCarga={errorCarga}
          errorGuardado={errorGuardado}
          onReintentar={reintentar}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Encabezado */}
      <h1 className="text-2xl font-bold text-gray-900">Ajustes</h1>
      <p className="mt-1 text-sm text-gray-500">Preferencias de tu cuenta en AgroVisión</p>

      <EstadoAjustes
        cargando={cargando}
        errorCarga={errorCarga}
        errorGuardado={errorGuardado}
        onReintentar={reintentar}
      />

      <Tarjeta titulo="Región" descripcion="Zona en la que se muestran las fechas y horas del panel">
        <Subgrupo icono="reloj" titulo="Zona horaria" />
        <Fila etiqueta="Zona horaria">
          <Selector
            valor={ajustes.zonaHoraria}
            opciones={ZONAS_HORARIAS}
            onChange={(v) => cambiar('zonaHoraria', v)}
          />
        </Fila>
      </Tarjeta>

      {/* ---------- Notificaciones — RF-02.5 ---------- */}
      <Tarjeta
        titulo="Notificaciones"
        descripcion="Canales y eventos para los que recibes alertas"
      >
        <Subgrupo icono="campana" titulo="Canales" />
        <PushNavegador activo={ajustes.pushNavegador} onChange={(v) => cambiar('pushNavegador', v)} />
        <CorreoNotificaciones />

        <p className="pt-5 text-sm text-gray-700">Eventos</p>
        <Fila etiqueta="Nuevas solicitudes asignadas" nota="Al recibir un caso para revisar">
          <Toggle
            activo={ajustes.nuevasSolicitudes}
            onChange={(v) => cambiar('nuevasSolicitudes', v)}
            etiqueta="Nuevas solicitudes asignadas"
          />
        </Fila>
      </Tarjeta>

      <InfoPlataforma />
    </div>
  )
}
