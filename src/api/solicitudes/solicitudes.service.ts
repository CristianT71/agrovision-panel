import { api } from '../axios'
import { descargarBlob } from '../descargas'

// RF-03 — estados tal como los guarda la API
export const ESTADOS_SOLICITUD = ['Pendiente', 'Enviada', 'Asignada', 'Resuelta', 'Descartada'] as const
export type EstadoSolicitud = (typeof ESTADOS_SOLICITUD)[number]

// RF-04.5 — clasificación de la evaluación humana
export const TIPOS_RESULTADO = [
  'Confirma diagnóstico IA',
  'Corrige diagnóstico IA',
  'Plaga nueva',
  'Imagen no diagnosticable',
  'Planta sana',
] as const
export type TipoResultado = (typeof TIPOS_RESULTADO)[number]

// En pantalla se habla de «afección»; el valor que viaja a la API sigue siendo 'Plaga nueva'
export const etiquetaTipoResultado = (tipo: string) => (tipo === 'Plaga nueva' ? 'Afección nueva' : tipo)

export interface Solicitud {
  id: string
  productorId: string
  // La API lo agrega uniendo con productores (la tabla solicitudes solo guarda el id)
  productorNombre: string | null
  agronomoId: string | null
  estado: EstadoSolicitud
  fecha: string
  municipio: string
  vereda: string
  finca: string
  confianzaIa: number | null
  modeloVersionId: string | null
  // Solo viene en el detalle: versión legible del modelo que usa el celular (p. ej. 1.3.2)
  modeloVersion?: string | null
  // Solo en el detalle: autorización de datos personales (Ley 1581) del productor; null si no la tiene
  autorizacionDatos?: { version: string; fecha: string | null } | null
  respuestaProfesional: string | null
  tipoResultado: TipoResultado | null
  plagaIdentificada: string | null
  fechaResolucion: string | null
  // La API ya no envía coordenadas aquí: este aviso dice si se pueden pedir en /solicitudes/:id/ubicacion
  tieneUbicacion: boolean
}

// RF-04.2 — ángulo con el que la app tomó cada foto
export type AnguloFoto = 'GENERAL' | 'HAZ' | 'ENVES' | 'DETALLE'

export const ETIQUETAS_ANGULO: Record<AnguloFoto, string> = {
  GENERAL: 'Vista general',
  HAZ: 'Haz foliar',
  ENVES: 'Envés foliar',
  DETALLE: 'Detalle',
}

// La API nunca expone la ruta del archivo: solo sus datos y si la app ya terminó de subirlo
export interface FotoSolicitud {
  id: string
  angulo: AnguloFoto
  orden: number
  tipoMime: string | null
  subida: boolean
}

// RF-04.6 — documento adjunto a la resolución (la ruta interna nunca sale de la API)
export interface AnexoResolucion {
  id: string
  nombreOriginal: string
  tipoMime: string
  tamanoBytes: number
  fechaSubida: string
}

// Deben coincidir con los límites de la API
export const MAX_ANEXOS_RESOLUCION = 5
export const MAX_MB_ANEXO = 10
export const TIPOS_ANEXO = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']

// RF-04.3 — caso resuelto parecido al que se revisa. Es de otro productor (y casi siempre de
// otro agrónomo): la API no envía su nombre, finca ni ubicación, y su detalle no es accesible.
export interface CasoSimilar {
  id: string
  plagaIdentificada: string | null
  tipoResultado: string | null
  fechaResolucion: string | null
  // Porcentaje de 0 a 100
  similitud: number
}

// RNF-03.1 — la lista se pagina y se filtra en el servidor, ordenada por fecha descendente.
// Al agrónomo la API siempre le devuelve solo lo suyo e ignora agronomoId y sinAsignar.
export interface FiltrosSolicitudes {
  estado?: EstadoSolicitud
  // Solo administrador
  agronomoId?: string
  // Solo administrador (RF-08.2): solicitudes "Enviada" sin agrónomo
  sinAsignar?: boolean
  // RF-03.5 — la API busca por productor, finca, vereda, municipio o código SOL-…
  busqueda?: string
  pagina?: number
  limite?: number
}

// Deben coincidir con los de la API
export const LIMITE_SOLICITUDES = 20

export interface PaginaSolicitudes {
  datos: Solicitud[]
  total: number
  pagina: number
  limite: number
}

// RF-03.4, RF-08.2 — todos los estados llegan siempre, con 0 si no hay
export interface ContadoresSolicitudes {
  total: number
  porEstado: Record<EstadoSolicitud, number>
  // Para el agrónomo siempre es 0
  sinAsignar: number
}

// RF-06.6 — caso de "Plaga nueva" tal como lo revisa el administrador
export interface CasoPlagaNueva {
  id: string
  plagaIdentificada: string | null
  fechaResolucion: string | null
  productorNombre: string | null
  finca: string
  vereda: string
  municipio: string
  respuestaProfesional: string | null
}

// RF-06.5 a RF-06.7 — tablero de resoluciones (solo administrador, ventana máxima de 90 días)
export interface ResolucionesTablero {
  desde: string
  hasta: string
  // Solicitudes "Resuelta" con fecha de resolución en la ventana
  total: number
  // Un tipo por cada TIPOS_RESULTADO; datos antiguos pueden traer tipos adicionales al final
  porTipo: { tipo: string; casos: number }[]
  plagasNuevas: {
    umbral: number
    // Siempre los últimos 7 días, sin importar la ventana pedida
    casosUltimaSemana: number
    alertaActiva: boolean
    // Solo los días con casos, en hora de Colombia
    serie: { dia: string; casos: number }[]
    // Los 50 más recientes
    casos: CasoPlagaNueva[]
  }
}

// RF-04.7 — la API rechaza respuestas de menos de 10 caracteres
export interface DatosResolucion {
  tipoResultado: TipoResultado
  plagaIdentificada: string
  respuestaProfesional: string
}

export const solicitudesService = {
  listar: (filtros: FiltrosSolicitudes = {}) =>
    api.get<PaginaSolicitudes>('/solicitudes', { params: filtros }).then((r) => r.data),
  contadores: () => api.get<ContadoresSolicitudes>('/solicitudes/contadores').then((r) => r.data),
  resoluciones: ({ desde, hasta }: { desde: Date; hasta: Date }) =>
    api
      .get<ResolucionesTablero>('/solicitudes/resoluciones', {
        params: { desde: desde.toISOString(), hasta: hasta.toISOString() },
      })
      .then((r) => r.data),
  obtener: (id: string) => api.get<Solicitud>(`/solicitudes/${id}`).then((r) => r.data),
  // Sin anexos viaja como JSON; con anexos, como multipart (los archivos van en el campo "anexos")
  resolver: (id: string, datos: DatosResolucion, anexos: File[] = []) => {
    if (anexos.length === 0) {
      return api.patch<Solicitud>(`/solicitudes/${id}/resolver`, datos).then((r) => r.data)
    }

    const formulario = new FormData()
    formulario.append('tipoResultado', datos.tipoResultado)
    formulario.append('plagaIdentificada', datos.plagaIdentificada)
    formulario.append('respuestaProfesional', datos.respuestaProfesional)
    anexos.forEach((anexo) => formulario.append('anexos', anexo))

    return api.patch<Solicitud>(`/solicitudes/${id}/resolver`, formulario).then((r) => r.data)
  },
  // RF-04.3 — los casos resueltos más parecidos (3 por defecto)
  similares: (id: string, limite = 3) =>
    api.get<CasoSimilar[]>(`/solicitudes/${id}/similares`, { params: { limite } }).then((r) => r.data),
  // RF-04.6 — anexos de la resolución
  listarAnexos: (id: string) => api.get<AnexoResolucion[]>(`/solicitudes/${id}/anexos`).then((r) => r.data),
  // Son privados: se piden con el token como blob y se descargan con un enlace temporal
  descargarAnexo: async (id: string, anexo: AnexoResolucion) => {
    const respuesta = await api.get<Blob>(`/solicitudes/${id}/anexos/${anexo.id}`, { responseType: 'blob' })
    descargarBlob(respuesta.data, anexo.nombreOriginal)
  },
  // RF-04.1 — fotos de la captura, en el orden en que las tomó la app
  listarFotos: (id: string) =>
    api
      .get<FotoSolicitud[]>(`/solicitudes/${id}/fotos`)
      .then((r) => [...r.data].sort((a, b) => a.orden - b.orden)),
  // Las fotos son privadas: se piden con el token y llegan como archivo (blob), no como URL pública
  descargarFoto: (id: string, fotoId: string) =>
    api.get<Blob>(`/solicitudes/${id}/fotos/${fotoId}`, { responseType: 'blob' }).then((r) => r.data),
  // RF-08.3 — solo administrador. La API notifica al agrónomo y responde 409 si otra persona asignó a la vez.
  // confirmarSobrecarga: el administrador acepta pasar de la carga máxima configurada en Ajustes (RF-08.4)
  asignar: (id: string, agronomoId: string, confirmarSobrecarga = false) =>
    api
      .patch<{ message: string; solicitud: Solicitud }>(`/solicitudes/${id}/asignar`, {
        agronomoId,
        ...(confirmarSobrecarga && { confirmarSobrecarga }),
      })
      .then((r) => r.data),
}

// La API solo acepta asignar (o reasignar) solicitudes en estos estados
export function puedeAsignarse(estado: EstadoSolicitud): boolean {
  return estado === 'Enviada' || estado === 'Asignada'
}

export const clavesSolicitudes = {
  todas: ['solicitudes'] as const,
  lista: (filtros: FiltrosSolicitudes = {}) => ['solicitudes', 'lista', filtros] as const,
  contadores: ['solicitudes', 'contadores'] as const,
  resoluciones: (rango: string) => ['solicitudes', 'resoluciones', rango] as const,
  detalle: (id: string) => ['solicitudes', 'detalle', id] as const,
  fotos: (id: string) => ['solicitudes', 'fotos', id] as const,
  anexos: (id: string) => ['solicitudes', 'anexos', id] as const,
  similares: (id: string) => ['solicitudes', 'similares', id] as const,
  foto: (id: string, fotoId: string) => ['solicitudes', 'fotos', id, fotoId] as const,
}

// La API puede enviar la confianza como fracción (0.87) o como porcentaje (87)
// null = la solicitud no trae un análisis de IA con confianza (sin captura, o el modelo no se decidió)
export function porcentajeConfianza(valor: number | null): number | null {
  if (valor === null) return null
  return Math.round(valor <= 1 ? valor * 100 : valor)
}

// "SOL-3F2A9C1B" — identificador corto para mostrar en pantalla
export function codigoSolicitud(id: string): string {
  return `SOL-${id.slice(0, 8).toUpperCase()}`
}

// El id de la versión del modelo es un UUID: en pantalla basta con el inicio
export function versionModeloCorta(modeloVersionId: string | null): string {
  return modeloVersionId ? `v-${modeloVersionId.slice(0, 8)}` : 'Sin análisis de IA'
}
