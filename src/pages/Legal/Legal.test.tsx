import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import EliminarCuenta from './EliminarCuenta'
import Privacidad from './Privacidad'

describe('páginas públicas legales', () => {
  it('la política no deja marcadores sin completar y explica cómo eliminar la cuenta', () => {
    const html = renderToStaticMarkup(<Privacidad />)
    expect(html.replace(/<[^>]*>/g, ' ')).not.toContain('[')
    expect(html).toContain('agrovision.sbs/eliminar-cuenta')
    expect(html).toContain('Ley 1581')
  })

  it('la eliminación empieza pidiendo el número y advierte que no se puede deshacer', () => {
    const html = renderToStaticMarkup(<EliminarCuenta />)
    expect(html).toContain('No se puede deshacer')
    expect(html).toContain('Enviarme el código')
  })
})
