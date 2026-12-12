import { NAVEGACAO, type Rota } from '@/app/rotas'
import { cn } from '@/lib/cn'

interface NavegacaoProps {
  rota: Rota | 'conta'
  variante: 'inferior' | 'lateral'
}

export function Navegacao({ rota, variante }: NavegacaoProps) {
  const inferior = variante === 'inferior'
  return (
    <nav aria-label="Navegação principal">
      <ul className={cn(inferior ? 'mx-auto grid max-w-md grid-cols-4' : 'flex flex-col gap-1')}>
        {NAVEGACAO.map(({ rota: destino, href, rotulo, Icone }) => {
          const ativo = destino === rota
          return (
            <li key={destino}>
              <a
                href={href}
                aria-current={ativo ? 'page' : undefined}
                className={cn(
                  'flex items-center rounded-xl font-medium transition-colors',
                  inferior
                    ? 'min-h-16 flex-col justify-center gap-1 text-xs'
                    : 'min-h-11 gap-3 px-3 text-sm',
                  ativo
                    ? inferior
                      ? 'text-marca'
                      : 'bg-marca-suave text-marca'
                    : 'text-texto-suave hover:text-texto',
                )}
              >
                <span
                  className={cn(
                    'flex items-center justify-center rounded-full',
                    inferior && 'h-7 w-14',
                    inferior && ativo && 'bg-marca-suave',
                  )}
                >
                  <Icone aria-hidden="true" className="size-5" strokeWidth={ativo ? 2.4 : 2} />
                </span>
                {rotulo}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
