// Notificaciones del navegador (las del sistema operativo). Solo salen si la persona dio permiso y
// activó el interruptor en Ajustes.
export type PermisoNavegador = NotificationPermission | 'no-disponible'

export const permisoNavegador = (): PermisoNavegador =>
  typeof Notification === 'undefined' ? 'no-disponible' : Notification.permission

export async function pedirPermisoNavegador(): Promise<PermisoNavegador> {
  if (permisoNavegador() !== 'default') return permisoNavegador()
  try {
    return await Notification.requestPermission()
  } catch {
    return 'no-disponible'
  }
}

export function avisarEnNavegador(titulo: string, texto: string, id: string) {
  if (permisoNavegador() !== 'granted') return
  try {
    // El mismo id no se repite si hay varias pestañas del panel abiertas
    new Notification(titulo, { body: texto, tag: id, icon: '/favicon-64.png' })
  } catch {
    // Algunos navegadores móviles solo permiten avisos desde un service worker
  }
}
