import type { ReactNode } from 'react'
import { Cloud, CloudOff, UserRound } from 'lucide-react'
import type { Rota } from '@/app/rotas'
import { useAuth } from '@/features/conta/useAuth'
import { useMetas } from '@/features/metas/useMetas'
import { cn } from '@/lib/cn'
import { Logo } from './Logo'
import { Navegacao } from './Navegacao'

function BotaoConta({ ativo, variante }: { ativo: boolean; variante: 'cabecalho' | 'lateral' }) {
  const { usuario } = useAuth()
  const { statusSincronizacao } = useMetas()
  const Icone = usuario ? (statusSincronizacao === 'erro' ? CloudOff : Cloud) : UserRound

  if (variante === 'cabecalho') {
    return (
      <a
        href="#/conta"
        aria-current={ativo ? 'page' : undefined}
        className={cn(
          'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors',
          ativo
            ? 'border-marca bg-marca-suave text-marca'
            : 'border-borda bg-superficie text-texto-suave hover:text-texto',
        )}
      >
        <Icone aria-hidden="true" className="size-4" />
        <span>{usuario ? 'Conta' : 'Entrar'}</span>
      </a>
    )
  }

  return (
    <a
      href="#/conta"
      aria-current={ativo ? 'page' : undefined}
      className={cn(
        'mt-auto flex min-h-11 items-center gap-3 rounded-xl border px-3 py-2 text-sm font-medium transition-colors',
        ativo
          ? 'border-marca bg-marca-suave text-marca'
          : 'border-borda bg-fundo/60 text-texto-suave hover:text-texto',
      )}
    >
      <Icone aria-hidden="true" className="size-5 shrink-0" />
      <span className="min-w-0 truncate">
        {usuario ? usuario.email ?? 'Sua conta' : 'Entrar ou criar conta'}
      </span>
    </a>
  )
}

export function AppLayout({ rota, children }: { rota: Rota | 'conta'; children: ReactNode }) {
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
        <BotaoConta ativo={rota === 'conta'} variante="lateral" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 lg:hidden">
          <Logo />
          <BotaoConta ativo={rota === 'conta'} variante="cabecalho" />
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
