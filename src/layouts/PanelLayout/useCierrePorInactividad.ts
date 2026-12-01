import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ajustesService, clavesAjustes } from '../../api/ajustes/ajustes.service'
import { authService } from '../../api/auth/auth.service'
import { iniciarActividadSiFalta, registrarActividad, sesionInactiva } from '../../api/auth/actividad'
import { cerrarSesion, obtenerToken } from '../../api/auth/session'

// RNF-02.2 — tras el tiempo sin entrar ni usar el panel se cierra la sesión; entrar reinicia la cuenta. Lo
// configura el administrador en Ajustes (por defecto 7 días, para no pedir códigos por SMS a cada rato). El servidor también lo aplica, pero no puede decidirlo solo si la pestaña
// no hace peticiones, y el sondeo de notificaciones y monitores no cuenta como actividad.
export const MINUTOS_INACTIVIDAD = 7 * 24 * 60
const MINUTOS_ENTRE_CONSULTAS = 5
const EVENTOS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const

// Máximo que se espera la revocación en el servidor antes de ir al login
const ESPERA_REVOCACION_MS = 3_000
let saliendo = false

// Se limpia lo local al instante y se espera (con tope) a que el servidor revoque el token:
// navegar de inmediato cancelaría la petición y el token seguiría sirviendo hasta vencer
async function salir() {
  if (saliendo) return
  saliendo = true
  const token = obtenerToken()
  cerrarSesion()
  if (token) {
    await Promise.race([
      authService.cerrarSesion(token).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, ESPERA_REVOCACION_MS)),
    ])
  }
  window.location.replace('/login?sesion=expirada')
}

export function useCierrePorInactividad() {
  // Si no se puede consultar, rige el valor por defecto; el servidor aplica el configurado de todos modos
  const ajuste = useQuery({
    queryKey: clavesAjustes.inactividad,
    queryFn: ajustesService.obtenerInactividad,
    staleTime: MINUTOS_ENTRE_CONSULTAS * 60_000,
    refetchInterval: MINUTOS_ENTRE_CONSULTAS * 60_000,
  })
  // Un cambio de ajuste no debe reiniciar los oyentes ni contarse como actividad: se lee al revisar
  const minutos = useRef(MINUTOS_INACTIVIDAD)
  // Hasta conocer el ajuste no se decide nada: con el valor por defecto se podría cerrar o renovar por error
  const listo = useRef(false)
  const configurados = ajuste.data?.minutosInactividad
  const consultado = !ajuste.isPending
  useEffect(() => {
    minutos.current = configurados ?? MINUTOS_INACTIVIDAD
    listo.current = consultado
    if (!consultado) return
    // Al abrir el panel (o recargarlo) tras el límite, la sesión se cierra; si entra a tiempo, se reinicia la cuenta
    if (sesionInactiva(minutos.current)) void salir()
    else if (document.visibilityState === 'visible') registrarActividad()
  }, [configurados, consultado])

  useEffect(() => {
    iniciarActividadSiFalta()

    // Un temporizador revisa cada minuto; también al volver a la pestaña, porque el navegador
    // frena los temporizadores de las pestañas ocultas
    const revisar = () => {
      if (listo.current && sesionInactiva(minutos.current)) void salir()
    }
    const intervalo = window.setInterval(revisar, 60_000)
    const alVolver = () => {
      if (document.visibilityState === 'visible') revisar()
    }

    let ultimoRegistro = 0
    const alActuar = () => {
      const ahora = Date.now()
      if (!listo.current || ahora - ultimoRegistro <= 5_000) return
      // Un clic después del límite no revive la sesión: primero se revisa el vencimiento
      if (sesionInactiva(minutos.current)) return void salir()
      ultimoRegistro = ahora
      registrarActividad()
    }

    EVENTOS.forEach((e) => window.addEventListener(e, alActuar, { passive: true }))
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      window.clearInterval(intervalo)
      EVENTOS.forEach((e) => window.removeEventListener(e, alActuar))
      document.removeEventListener('visibilitychange', alVolver)
    }
  }, [])
}
