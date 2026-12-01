import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  clavesPlataforma,
  plataformaService,
  type AreaAuditoria,
} from '../../api/plataforma/plataforma.service'
import { mensajeDeError } from '../../api/axios'
import { formatearFechaHora } from '../../utils/fechas'
import Paginacion from '../../components/Paginacion/Paginacion'

const LIMITE = 20

const AREAS: Record<AreaAuditoria, string> = {
  modelos: 'Modelos IA',
  reglas: 'Reglas de zona',
  ubicaciones: 'Consultas de ubicación',
  vuelos: 'Vuelos',
}

// "cambio_canal" -> "Cambio canal"
const legible = (accion: string) => accion.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase())

// RF-09.4 — historial de solo lectura: quién hizo qué y cuándo
export default function Auditoria() {
  const [area, setArea] = useState<AreaAuditoria | ''>('')
  const [pagina, setPagina] = useState(1)

  const consulta = useQuery({
    queryKey: [...clavesPlataforma.auditoria, area, pagina],
    queryFn: () => plataformaService.auditoria(pagina, LIMITE, area || undefined),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/ajustes" className="text-sm font-medium text-agro-green hover:underline">
        ← Volver a Ajustes
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">Log de auditoría</h1>
      <p className="mt-1 text-sm text-gray-500">
        Historial de acciones del sistema. Es de solo lectura y se conserva 2 años.
      </p>

      <label className="mt-5 block text-sm text-gray-600">
        Área
        <select
          value={area}
          onChange={(e) => {
            setArea(e.target.value as AreaAuditoria | '')
            setPagina(1)
          }}
          className="ml-3 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm"
        >
          <option value="">Todas</option>
          {Object.entries(AREAS).map(([valor, nombre]) => (
            <option key={valor} value={valor}>
              {nombre}
            </option>
          ))}
        </select>
      </label>

      <section className="mt-4 overflow-x-auto rounded-2xl bg-white p-4">
        {consulta.isPending ? (
          <p className="py-8 text-center text-sm text-gray-400">Cargando...</p>
        ) : consulta.isError ? (
          <p role="alert" className="py-8 text-center text-sm text-red-600">
            {mensajeDeError(consulta.error, 'No se pudo cargar la auditoría.')}
          </p>
        ) : consulta.data.items.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">No hay registros.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-gray-400">
              <tr>
                <th className="py-2 pr-4">Fecha</th>
                <th className="py-2 pr-4">Quién</th>
                <th className="py-2 pr-4">Área</th>
                <th className="py-2 pr-4">Acción</th>
                <th className="py-2">Detalle</th>
              </tr>
            </thead>
            <tbody>
              {consulta.data.items.map((r) => (
                <tr key={r.id} className="border-t border-gray-100 align-top">
                  <td className="whitespace-nowrap py-3 pr-4 text-gray-600">{formatearFechaHora(r.fecha)}</td>
                  <td className="py-3 pr-4 text-gray-900">{r.actor}</td>
                  <td className="py-3 pr-4 text-gray-600">{AREAS[r.area]}</td>
                  <td className="py-3 pr-4 font-medium text-gray-900">{legible(r.accion)}</td>
                  <td className="py-3 text-gray-600">{r.detalle ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {consulta.data && consulta.data.total > LIMITE && (
        <Paginacion
          total={consulta.data.total}
          pagina={pagina}
          limite={LIMITE}
          cargando={consulta.isPlaceholderData}
          onCambiar={setPagina}
        />
      )}
    </div>
  )
}
