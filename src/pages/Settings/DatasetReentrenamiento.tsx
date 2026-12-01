import { useMutation, useQuery } from '@tanstack/react-query'
import { clavesPlataforma, plataformaService } from '../../api/plataforma/plataforma.service'
import { descargarBlob } from '../../api/descargas'
import { mensajeDeError } from '../../api/axios'
import { Fila } from './SettingsUI'

export default function DatasetReentrenamiento() {
  const resumen = useQuery({ queryKey: clavesPlataforma.dataset, queryFn: plataformaService.resumenDataset })
  const descarga = useMutation({
    mutationFn: plataformaService.descargarDataset,
    onSuccess: (blob) => descargarBlob(blob, 'dataset-reentrenamiento.zip'),
  })
  const fotos = resumen.data?.fotos ?? 0

  return (
    <>
      {/* RNF-01.3 — la exportación nunca lleva GPS ni EXIF: no es algo que se pueda apagar */}
      <Fila
        etiqueta="Anonimizar exportaciones"
        nota="Las fotos salen sin GPS, metadatos, nombres, teléfonos ni fincas"
      >
        <span className="text-sm text-gray-500">Siempre activo</span>
      </Fila>

      <Fila
        etiqueta="Dataset para reentrenar"
        nota={
          resumen.isError
            ? 'No se pudo consultar cuántas fotos hay'
            : `${fotos} ${fotos === 1 ? 'foto' : 'fotos'} de casos diagnosticados cuyos productores permitieron usarlas`
        }
      >
        <button
          type="button"
          disabled={fotos === 0 || descarga.isPending}
          onClick={() => descarga.mutate()}
          className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-agro-green transition hover:bg-[#f5faf7] disabled:opacity-50"
        >
          {descarga.isPending ? 'Preparando...' : 'Descargar .zip'}
        </button>
      </Fila>
      {descarga.isError && (
        <p role="alert" className="text-sm text-red-600">
          {mensajeDeError(descarga.error, 'No se pudo descargar el dataset.')}
        </p>
      )}
    </>
  )
}
