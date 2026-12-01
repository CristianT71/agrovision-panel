// Zona elegida en Ajustes. Las fechas del panel se muestran en ella; mientras no se conozca, la de Colombia.
const ZONAS: Record<string, string> = {
  'Bogotá (UTC−5)': 'America/Bogota',
  'Ciudad de México (UTC−6)': 'America/Mexico_City',
  'Lima (UTC−5)': 'America/Lima',
  'Quito (UTC−5)': 'America/Guayaquil',
}

export const ZONA_POR_DEFECTO = 'America/Bogota'

let actual = ZONA_POR_DEFECTO

export function fijarZonaHoraria(opcion: string | undefined): string {
  actual = (opcion && ZONAS[opcion]) || ZONA_POR_DEFECTO
  return actual
}

export const zonaHoraria = () => actual
