import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ajustesService, clavesAjustes } from '../../api/ajustes/ajustes.service'
import { mensajeDeError } from '../../api/axios'

// RNF-PRI-02: las imágenes del lote salen hacia un proveedor externo de IA solo si el responsable lo acepta.
// La API lo exige también, no basta con ocultar el chat.
export default function PermisoIa({
  permitido,
  onCambiar,
}: {
  permitido: boolean
  onCambiar: (permitido: boolean) => void
}) {
  const queryClient = useQueryClient()
  const ajustes = useQuery({ queryKey: clavesAjustes.mios, queryFn: ajustesService.obtenerMios })
  const aceptado = ajustes.data?.aceptaImagenesIa === true

  useEffect(() => {
    if (aceptado !== permitido) onCambiar(aceptado)
  }, [aceptado, permitido, onCambiar])

  const aceptar = useMutation({
    mutationFn: () => ajustesService.guardarMios({ aceptaImagenesIa: true }),
    onSuccess: (guardados) => queryClient.setQueryData(clavesAjustes.mios, guardados),
  })

  if (aceptado || ajustes.isPending) return null

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      <p>
        Para analizar el vuelo, sus imágenes se envían a un proveedor externo de inteligencia artificial
        (Fireworks AI). Acepta solo si tienes autorización para compartir las imágenes de ese lote.
      </p>
      <button
        type="button"
        onClick={() => aceptar.mutate()}
        disabled={aceptar.isPending}
        className="mt-2 rounded-lg bg-agro-green px-3 py-1.5 font-medium text-white disabled:opacity-50"
      >
        Acepto enviar las imágenes
      </button>
      {aceptar.isError && (
        <p role="alert" className="mt-1 text-red-700">
          {mensajeDeError(aceptar.error, 'No se pudo guardar tu respuesta.')}
        </p>
      )}
    </div>
  )
}
