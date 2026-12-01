import Marco from './Marco'

// Página pública (agrovision.sbs/privacidad). Es la dirección de la política que pide Google Play y debe
// decir lo mismo que la política que muestra la app antes de pedir el código.
const SECCIONES: { titulo: string; parrafos?: string[]; lista?: string[] }[] = [
  {
    titulo: '1. Responsable del tratamiento',
    parrafos: ['El responsable del tratamiento de tus datos es el Servicio Nacional de Aprendizaje – SENA.'],
  },
  {
    titulo: '2. Qué datos recolectamos',
    lista: [
      'Tu número de celular.',
      'Tu nombre, el nombre de tu finca, la vereda y el municipio.',
      'Las fotos que tomas de tus cultivos.',
      'La ubicación (coordenadas) del lugar donde tomas cada foto, cuando lo permites.',
      'Los mensajes que intercambias con el agrónomo asignado.',
      'Datos de uso de la app sin tu nombre: resultado de cada análisis, correcciones, versión y un identificador de la instalación.',
    ],
    parrafos: ['No recolectamos datos sensibles.'],
  },
  {
    titulo: '3. Para qué los usamos',
    lista: [
      'Verificar tu identidad con un código enviado por mensaje.',
      'Que un agrónomo revise tus casos y te responda.',
      'Ubicar los casos para entender dónde aparecen las plagas.',
      'Mejorar el modelo de reconocimiento, solo si lo autorizas aparte con la opción «Usar mis fotos para mejorar el modelo».',
      'Generar estadísticas del programa sin identificarte.',
    ],
  },
  {
    titulo: '4. Con quién se comparten',
    parrafos: [
      'Tus fotos, la ubicación de la captura y tu información de contacto las ve el agrónomo que atiende tu solicitud y el personal autorizado del SENA que administra el programa. No vendemos tus datos.',
    ],
  },
  {
    titulo: '5. Tus derechos',
    parrafos: [
      'Como titular puedes conocer, actualizar y rectificar tus datos; pedir prueba de la autorización que diste; ser informado del uso que se les da; presentar quejas ante la Superintendencia de Industria y Comercio; revocar tu autorización y pedir que se supriman tus datos cuando no exista un deber legal de conservarlos.',
      'Puedes revocar tu autorización desde Ajustes › Privacidad en la app.',
    ],
  },
  {
    titulo: '6. Eliminar tu cuenta',
    parrafos: [
      'Puedes eliminar tu cuenta desde la app (Ajustes › Eliminar mi cuenta) o en agrovision.sbs/eliminar-cuenta. Se borran tu número, tu perfil, tus solicitudes con sus fotos, mensajes y respuestas, y las detecciones enviadas.',
      'Se conservan las estadísticas de uso que no te identifican y los registros internos de seguridad, que solo guardan identificadores.',
    ],
  },
  {
    titulo: '7. Respuestas facultativas',
    parrafos: [
      'Autorizar el tratamiento es voluntario, pero sin la autorización no podemos atender tus solicitudes de revisión. Puedes usar el escaneo y el catálogo sin crear cuenta.',
    ],
  },
  {
    titulo: '8. Cómo contactarnos',
    parrafos: [
      'Escribe al correo de ayuda publicado en la ficha de Coffee Check en Google Play, o acude al SENA, Centro de Gestión y Desarrollo Sostenible Surcolombiano, en Pitalito (Huila). Atenderemos tu consulta o reclamo dentro de los plazos de la ley.',
    ],
  },
  {
    titulo: '9. Vigencia y cambios',
    parrafos: [
      'Conservamos tus datos mientras mantengas tu cuenta y sea necesario para las finalidades descritas. Si esta política cambia, la app te la volverá a mostrar.',
    ],
  },
]

export default function Privacidad() {
  return (
    <Marco titulo="Política de privacidad">
      <p>
        Coffee Check (AgroVisión) es una herramienta del SENA para el diagnóstico de afecciones del café. Esta política
        explica cómo se tratan tus datos personales, conforme a la Ley 1581 de 2012 y sus decretos reglamentarios.
      </p>
      {SECCIONES.map((s) => (
        <section key={s.titulo} className="mt-6">
          <h2 className="font-semibold text-gray-900">{s.titulo}</h2>
          {s.lista && (
            <ul className="mt-2 list-disc pl-5">
              {s.lista.map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>
          )}
          {s.parrafos?.map((p) => (
            <p key={p} className="mt-2">{p}</p>
          ))}
        </section>
      ))}
    </Marco>
  )
}
