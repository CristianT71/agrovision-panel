// Cliente propio para la página pública de eliminación: no usa el cliente del panel (con su sesión y
// redirecciones) ni guarda el token; solo vive en memoria mientras se elimina la cuenta.
const API = import.meta.env.VITE_API_URL

async function pedir(ruta: string, metodo: string, cuerpo: unknown, token?: string): Promise<unknown> {
  let respuesta: Response
  try {
    respuesta = await fetch(`${API}${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(cuerpo),
    })
  } catch {
    throw new Error('No se pudo conectar. Revisa tu internet e inténtalo de nuevo.')
  }
  const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    const mensaje = (datos as { mensaje?: string | string[] } | null)?.mensaje
    throw new Error(Array.isArray(mensaje) ? mensaje.join(' ') : (mensaje ?? 'Algo salió mal. Inténtalo de nuevo.'))
  }
  return datos
}

export const telefonoColombiano = (digitos: string) => `+57${digitos}`

export const cuentaPublica = {
  // Sin rol: un número que no tiene cuenta recibe error en vez de crearse una nueva
  pedirCodigo: (telefono: string) => pedir('/auth/solicitar-otp', 'POST', { telefono }),

  async eliminar(telefono: string, codigo: string): Promise<void> {
    const sesion = (await pedir('/auth/validar-otp', 'POST', { telefono, codigo })) as {
      accessToken: string
      usuario: { rol: string }
    }
    if (sesion.usuario.rol !== 'productor') {
      await pedir('/auth/cerrar-sesion', 'POST', {}, sesion.accessToken).catch(() => {})
      throw new Error('Esta página es para cuentas de la app. Las del panel las gestiona el administrador.')
    }
    await pedir('/productores/me', 'DELETE', { confirmacion: true }, sesion.accessToken)
  },
}
