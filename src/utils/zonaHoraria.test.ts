import { afterEach, describe, expect, it } from 'vitest'
import { fijarZonaHoraria, ZONA_POR_DEFECTO } from './zonaHoraria'
import { formatearFechaHora } from './fechas'

describe('zona horaria del panel', () => {
  afterEach(() => fijarZonaHoraria(undefined))

  it('las fechas se muestran en la zona elegida', () => {
    const instante = '2026-12-01T05:30:00Z'

    fijarZonaHoraria('Bogotá (UTC−5)')
    expect(formatearFechaHora(instante, { hourCycle: 'h23', hour: '2-digit' })).toContain('00:30')

    fijarZonaHoraria('Ciudad de México (UTC−6)')
    expect(formatearFechaHora(instante, { hourCycle: 'h23', hour: '2-digit' })).toContain('23:30')
  })

  it('una opción desconocida deja la zona de Colombia', () => {
    expect(fijarZonaHoraria('Marte')).toBe(ZONA_POR_DEFECTO)
  })
})
