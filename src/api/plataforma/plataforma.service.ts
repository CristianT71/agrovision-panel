import { api } from '../axios'

export interface InfoPlataforma {
  version: string
  entorno: string
  soporte: string | null
  iniciadoEn: string
}

export type AreaAuditoria = 'modelos' | 'reglas' | 'ubicaciones' | 'vuelos'

export interface RegistroAuditoria {
  id: string
  area: AreaAuditoria
  accion: string
  detalle: string | null
  actor: string
  fecha: string
}

export interface PaginaAuditoria {
  items: RegistroAuditoria[]
  total: number
  pagina: number
  limite: number
}

export const plataformaService = {
  info: () => api.get<InfoPlataforma>('/sistema/info').then((r) => r.data),
  auditoria: (pagina: number, limite: number, area?: AreaAuditoria) =>
    api.get<PaginaAuditoria>('/auditoria', { params: { pagina, limite, area } }).then((r) => r.data),
  resumenDataset: () => api.get<{ fotos: number }>('/datasets/reentrenamiento/resumen').then((r) => r.data),
  // Puede pesar bastante: sin límite de espera propio
  descargarDataset: () =>
    api.get<Blob>('/datasets/reentrenamiento', { responseType: 'blob', timeout: 0 }).then((r) => r.data),
}

export const clavesPlataforma = {
  info: ['plataforma', 'info'] as const,
  auditoria: ['plataforma', 'auditoria'] as const,
  dataset: ['plataforma', 'dataset'] as const,
}
