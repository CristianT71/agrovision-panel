import { useQuery } from '@tanstack/react-query'
import { clavesPlataforma, plataformaService } from '../../api/plataforma/plataforma.service'
import { formatearFechaHora } from '../../utils/fechas'
import { InfoSistema } from './SettingsUI'

// RF-AJU-04: los datos salen de la API que está respondiendo, no de textos fijos
export default function InfoPlataforma() {
  const info = useQuery({ queryKey: clavesPlataforma.info, queryFn: plataformaService.info })
  const o = (valor: string | undefined) => valor ?? (info.isError ? 'No disponible' : 'Cargando...')

  return (
    <InfoSistema
      datos={[
        { etiqueta: 'Versión del panel', valor: __VERSION_PANEL__ },
        { etiqueta: 'Versión de la API', valor: o(info.data?.version) },
        { etiqueta: 'Entorno', valor: o(info.data?.entorno) },
        {
          etiqueta: 'En funcionamiento desde',
          valor: info.data ? formatearFechaHora(info.data.iniciadoEn) : o(undefined),
        },
        { etiqueta: 'Soporte técnico', valor: info.data ? (info.data.soporte ?? 'Equipo AgroVisión, SENA Pitalito') : o(undefined) },
      ]}
    />
  )
}
