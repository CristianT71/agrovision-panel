import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  clavesNotificaciones,
  notificacionesService,
  type Notificacion,
} from '../../api/notificaciones/notificaciones.service'
import { obtenerSesion } from '../../api/auth/session'
import { mensajeDeError } from '../../api/axios'
import { haceCuanto } from '../../utils/fechas'
import { avisarEnNavegador } from '../../utils/avisoNavegador'
import { ajustesService, clavesAjustes } from '../../api/ajustes/ajustes.service'
import {
  guardarSonidoActivo,
  prepararSonido,
  sonarNotificacion,
  sonidoActivo,
} from '../../utils/sonidoNotificacion'

// Cada cuánto se pregunta por notificaciones nuevas: una solicitud urgente no debe esperar un minuto
const INTERVALO_CONSULTA_MS = 15_000

export default function NotificationsMenu() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const esAdmin = obtenerSesion()?.rol === 'administrador'
  const [abierto, setAbierto] = useState(false)
  // La API no permite borrar: la X solo las oculta durante esta sesión
  const [ocultas, setOcultas] = useState<Set<string>>(() => new Set())
  const ref = useRef<HTMLDivElement>(null)
  const [sonido, setSonido] = useState(sonidoActivo)
  // La campana se sacude al llegar una nueva y deja de hacerlo al abrirla
  const [sacudiendo, setSacudiendo] = useState(false)
  const anteriores = useRef<number | null>(null)
  const tituloOriginal = useRef(document.title)

  // RF-02.5 — el contador se consulta periódicamente; la lista solo al abrir la campana
  const contador = useQuery({
    queryKey: clavesNotificaciones.noLeidas,
    queryFn: notificacionesService.noLeidas,
    refetchInterval: INTERVALO_CONSULTA_MS,
  })

  const lista = useQuery({
    queryKey: clavesNotificaciones.lista,
    queryFn: () => notificacionesService.listar(20),
    enabled: abierto,
  })

  const noLeidas = contador.data?.total ?? 0

  const ajustes = useQuery({ queryKey: clavesAjustes.mios, queryFn: ajustesService.obtenerMios })
  const pushActivo = ajustes.data?.pushNavegador === true

  // El navegador solo deja sonar tras la primera interacción
  useEffect(() => prepararSonido(), [])

  // Aviso cuando el contador SUBE (la primera lectura al entrar no cuenta como nueva)
  useEffect(() => {
    if (contador.data === undefined) return
    const previo = anteriores.current
    anteriores.current = noLeidas
    if (previo !== null && noLeidas > previo) {
      setSacudiendo(true)
      if (sonido) sonarNotificacion()
      if (pushActivo) {
        // La más reciente sin leer es la que acaba de llegar
        void notificacionesService
          .listar(1)
          .then(({ items }) => {
            const nueva = items[0]
            if (nueva && !nueva.leida) avisarEnNavegador(nueva.titulo, nueva.descripcion, nueva.id)
          })
          .catch(() => {})
      }
    }
  }, [noLeidas, contador.data, sonido, pushActivo])

  // También avisa en la pestaña si la persona está en otra ventana
  useEffect(() => {
    const base = tituloOriginal.current
    document.title = noLeidas > 0 ? `(${noLeidas}) ${base}` : base
    return () => {
      document.title = base
    }
  }, [noLeidas])
  const notificaciones = (lista.data?.items ?? []).filter((n) => !ocultas.has(n.id))

  // Cerrar al hacer clic afuera o con Escape
  useEffect(() => {
    if (!abierto) return
    const clicAfuera = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(false)
    }
    document.addEventListener('mousedown', clicAfuera)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', clicAfuera)
      document.removeEventListener('keydown', escape)
    }
  }, [abierto])

  const actualizar = () => queryClient.invalidateQueries({ queryKey: clavesNotificaciones.todas })

  // RF-02.6 — de "no leído" a "leído"
  const marcarUna = useMutation({ mutationFn: notificacionesService.marcarLeida, onSuccess: actualizar })
  const marcarTodo = useMutation({ mutationFn: notificacionesService.marcarTodas, onSuccess: actualizar })

  const ocultar = (n: Notificacion) => {
    if (!n.leida) marcarUna.mutate(n.id)
    setOcultas((prev) => new Set(prev).add(n.id))
  }

  // Lleva al recurso relacionado según el rol
  const destino = (n: Notificacion): string | null => {
    // RF-06.7 — la alerta de plagas nuevas no apunta a un recurso: se revisa en el tablero
    if (n.tipo === 'alerta_plaga' || n.tipo === 'fallo_ota') return esAdmin ? '/dashboard' : null
    if (n.tipo === 'despliegue_modelo') return esAdmin ? '/modelos' : null
    switch (n.referenciaTipo) {
      case 'solicitud':
        if (esAdmin) return '/casos'
        return n.referenciaId ? `/solicitudes/${n.referenciaId}` : '/solicitudes'
      case 'plaga':
        return esAdmin ? null : '/catalogo'
      case 'agronomo':
      case 'productor':
        return esAdmin ? '/cuentas' : null
      default:
        return null
    }
  }

  const abrirNotificacion = (n: Notificacion) => {
    if (!n.leida) marcarUna.mutate(n.id)
    const ruta = destino(n)
    if (ruta) {
      setAbierto(false)
      navigate(ruta)
    }
  }

  const errorMarcado = marcarUna.error ?? marcarTodo.error

  return (
    <div ref={ref} className="relative">
      {/* Campana — RF-02.5 */}
      <button
        type="button"
        title="Notificaciones"
        onClick={() => {
          setSacudiendo(false)
          setAbierto((a) => !a)
        }}
        className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition ${
          abierto
            ? 'bg-[#eaf4ee] text-agro-green'
            : 'text-gray-400 hover:bg-[#eaf4ee] hover:text-gray-700'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          className={`h-5 w-5 ${sacudiendo ? 'campana-sacudida' : ''}`}
        >
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" strokeLinecap="round" />
        </svg>
        {noLeidas > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {sacudiendo && <span className="absolute inset-0 animate-ping rounded-full bg-amber-400 opacity-75" />}
            <span className="relative">{noLeidas > 9 ? '9+' : noLeidas}</span>
          </span>
        )}
      </button>

      {/* Panel desplegable */}
      {abierto && (
        <div className="absolute right-0 top-full z-40 mt-3 w-96 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
          {/* Encabezado */}
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-900">Notificaciones</h3>
              {noLeidas > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-xs font-semibold text-white">
                  {noLeidas}
                </span>
              )}
            </div>
            <button
              type="button"
              title={sonido ? 'Silenciar avisos' : 'Activar sonido de avisos'}
              onClick={() => {
                guardarSonidoActivo(!sonido)
                setSonido(!sonido)
              }}
              className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
                <path d="M4 10v4h4l5 4V6L8 10H4Z" strokeLinejoin="round" />
                {sonido ? (
                  <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" strokeLinecap="round" />
                ) : (
                  <path d="M17 9l4 6M21 9l-4 6" strokeLinecap="round" />
                )}
              </svg>
            </button>
            {noLeidas > 0 && (
              <button
                type="button"
                onClick={() => marcarTodo.mutate()}
                disabled={marcarTodo.isPending}
                className="text-sm font-medium text-agro-green hover:underline disabled:opacity-50"
              >
                Marcar todo como leído
              </button>
            )}
          </div>

          {errorMarcado && (
            <p className="border-t border-gray-100 bg-red-50 px-5 py-2 text-xs text-red-600">
              {mensajeDeError(errorMarcado, 'No se pudo actualizar la notificación.')}
            </p>
          )}

          {/* Lista */}
          {lista.isPending ? (
            <p className="border-t border-gray-100 px-5 py-10 text-center text-sm text-gray-400">
              Cargando notificaciones...
            </p>
          ) : lista.isError ? (
            <div className="border-t border-gray-100 px-5 py-8 text-center text-sm text-red-600">
              <p>{mensajeDeError(lista.error, 'No se pudieron cargar las notificaciones.')}</p>
              <button
                type="button"
                onClick={() => lista.refetch()}
                className="mt-2 text-xs font-medium underline"
              >
                Reintentar
              </button>
            </div>
          ) : notificaciones.length === 0 ? (
            <div className="flex flex-col items-center border-t border-gray-100 px-5 py-10 text-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-8 w-8 text-gray-300">
                <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.7 21a2 2 0 0 1-3.4 0" strokeLinecap="round" />
              </svg>
              <p className="mt-2 text-sm text-gray-400">No tienes notificaciones</p>
            </div>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {notificaciones.map((n) => (
                <li
                  key={n.id}
                  onClick={() => abrirNotificacion(n)}
                  className={`group flex cursor-pointer gap-3 border-t border-gray-100 px-5 py-4 transition ${
                    n.leida ? 'bg-white hover:bg-gray-50' : 'bg-[#f5faf7] hover:bg-[#edf6f0]'
                  }`}
                >
                  {/* Icono según el tipo o el recurso relacionado */}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      n.tipo === 'alerta_plaga'
                        ? 'bg-amber-50 text-amber-600'
                        : n.referenciaTipo === 'solicitud'
                          ? 'bg-[#e3f1e8] text-agro-green'
                          : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {n.tipo === 'alerta_plaga' ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                        <path d="M12 4l9 16H3l9-16Z" strokeLinejoin="round" />
                        <path d="M12 10v4M12 17h.01" strokeLinecap="round" />
                      </svg>
                    ) : n.referenciaTipo === 'solicitud' ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
                        <rect x="5" y="4" width="14" height="17" rx="2" />
                        <path d="M9 4V3h6v1M9 11h6M9 15h4" strokeLinecap="round" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
                      </svg>
                    )}
                  </div>

                  {/* Texto */}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm ${
                        n.leida ? 'font-medium text-gray-500' : 'font-semibold text-gray-900'
                      }`}
                    >
                      {n.titulo}
                    </p>
                    <p className={`mt-0.5 text-sm ${n.leida ? 'text-gray-400' : 'text-gray-600'}`}>
                      {n.descripcion}
                    </p>
                    <p className="mt-1.5 text-xs text-gray-400">{haceCuanto(n.fecha)}</p>
                  </div>

                  {/* Ocultar: la marca como leída y la quita de la lista en esta sesión */}
                  <button
                    type="button"
                    title="Ocultar"
                    onClick={(e) => {
                      e.stopPropagation()
                      ocultar(n)
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center self-center rounded-md text-gray-300 transition hover:bg-red-50 hover:text-red-500"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
                      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
