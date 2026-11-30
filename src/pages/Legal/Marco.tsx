import type { ReactNode } from 'react'

// Marco común de las páginas públicas legales: mismo lenguaje visual que /descargas y el panel
export default function Marco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7faf8] px-4 py-10">
      <main className="mx-auto max-w-2xl">
        <header className="flex items-center gap-3">
          <img src="/logo-coffecheck.png" alt="" className="h-11 w-11 rounded-xl bg-white p-1" />
          <div>
            <p className="text-xs uppercase tracking-wider text-gray-400">Coffee Check · AgroVisión</p>
            <h1 className="text-2xl font-bold text-gray-900">{titulo}</h1>
          </div>
        </header>
        <div className="mt-6 rounded-2xl bg-white p-6 text-sm leading-relaxed text-gray-600 sm:p-8">{children}</div>
        <nav className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-agro-green">
          <a href="/privacidad" className="hover:underline">Política de privacidad</a>
          <a href="/eliminar-cuenta" className="hover:underline">Eliminar mi cuenta</a>
          <a href="/descargas" className="hover:underline">Descargar la app</a>
        </nav>
      </main>
    </div>
  )
}
