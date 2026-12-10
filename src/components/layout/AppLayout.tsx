import type { ReactNode } from 'react'
import type { Rota } from '@/app/rotas'
import { Logo } from './Logo'
import { Navegacao } from './Navegacao'

export function AppLayout({ rota, children }: { rota: Rota; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#conteudo"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('conteudo')?.focus()
        }}
        className="sr-only z-50 rounded-full bg-marca px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>

      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:gap-8 lg:border-r lg:border-borda lg:bg-superficie lg:px-4 lg:py-6">
        <Logo />
        <Navegacao rota={rota} variante="lateral" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 lg:hidden">
          <Logo />
        </header>

        <main
          id="conteudo"
          tabIndex={-1}
          className="mx-auto w-full max-w-3xl flex-1 px-4 pt-2 pb-[calc(5.5rem+env(safe-area-inset-bottom))] outline-none sm:px-6 lg:pt-10 lg:pb-12"
        >
          {children}
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-superficie/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <Navegacao rota={rota} variante="inferior" />
      </div>
    </div>
  )
}
