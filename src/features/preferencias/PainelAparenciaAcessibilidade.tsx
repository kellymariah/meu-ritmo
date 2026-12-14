import { useState, type KeyboardEvent } from 'react'
import { Contrast, Monitor, Moon, Sparkles, Sun, Type } from 'lucide-react'
import { Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { TamanhoTexto, Tema } from './contexto'
import { usePreferencias } from './usePreferencias'

const OPCOES_TEMA: { valor: Tema; rotulo: string; Icone: typeof Sun }[] = [
  { valor: 'sistema', rotulo: 'Sistema', Icone: Monitor },
  { valor: 'claro', rotulo: 'Claro', Icone: Sun },
  { valor: 'escuro', rotulo: 'Escuro', Icone: Moon },
]

const OPCOES_TEXTO: { valor: TamanhoTexto; rotulo: string }[] = [
  { valor: 'padrao', rotulo: 'Padrão' },
  { valor: 'grande', rotulo: 'Grande' },
  { valor: 'extra', rotulo: 'Extra grande' },
]

function InterruptorAcessibilidade({
  id,
  titulo,
  descricao,
  ativo,
  aoAlternar,
  Icone,
}: {
  id: string
  titulo: string
  descricao: string
  ativo: boolean
  aoAlternar: (proximo: boolean) => void
  Icone: typeof Contrast
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-borda bg-fundo/50 px-4 py-3">
      <div className="flex min-w-0 items-start gap-3">
        <Icone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-marca" />
        <div className="min-w-0">
          <p id={`${id}-titulo`} className="text-sm font-semibold text-texto">
            {titulo}
          </p>
          <p id={`${id}-desc`} className="text-xs leading-relaxed text-texto-suave">
            {descricao}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={ativo}
        aria-labelledby={`${id}-titulo`}
        aria-describedby={`${id}-desc`}
        onClick={() => aoAlternar(!ativo)}
        className={cn(
          'relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 transition-colors',
          ativo ? 'border-marca bg-marca' : 'border-borda-forte bg-superficie',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'inline-block size-5 rounded-full transition-transform',
            ativo
              ? 'translate-x-7 bg-sobre-marca'
              : 'translate-x-1 bg-texto-suave',
          )}
        />
      </button>
    </div>
  )
}

export function PainelAparenciaAcessibilidade() {
  const {
    tema,
    tamanhoTexto,
    altoContraste,
    reduzirAnimacoes,
    definirTema,
    definirTamanhoTexto,
    definirAltoContraste,
    definirReduzirAnimacoes,
  } = usePreferencias()
  const [anuncio, setAnuncio] = useState('')

  function escolherTema(novo: Tema, rotulo: string) {
    definirTema(novo)
    setAnuncio(`Tema alterado para ${rotulo}.`)
  }

  function escolherTexto(novo: TamanhoTexto, rotulo: string) {
    definirTamanhoTexto(novo)
    setAnuncio(`Tamanho do texto alterado para ${rotulo}.`)
  }

  function navegarRadios<T>(
    e: KeyboardEvent<HTMLButtonElement>,
    indiceAtual: number,
    opcoes: readonly { valor: T; rotulo: string }[],
    aoEscolher: (valor: T, rotulo: string) => void,
  ) {
    let delta = 0
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') delta = 1
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') delta = -1
    else return

    e.preventDefault()
    const proximoIndice = (indiceAtual + delta + opcoes.length) % opcoes.length
    const proximo = opcoes[proximoIndice]
    aoEscolher(proximo.valor, proximo.rotulo)
    const grupo = e.currentTarget.parentElement
    const botoes = grupo?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
    botoes?.[proximoIndice]?.focus()
  }

  return (
    <Card aria-labelledby="titulo-aparencia" className="flex flex-col gap-5">
      <div>
        <h2 id="titulo-aparencia" className="font-serif text-lg font-bold text-texto">
          Aparência e acessibilidade
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-texto-suave">
          Ajuste o visual e o conforto de leitura. Suas preferências ficam salvas neste aparelho.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p id="rotulo-tema" className="text-sm font-semibold text-texto">
          Tema
        </p>
        <div
          role="radiogroup"
          aria-labelledby="rotulo-tema"
          className="grid grid-cols-3 gap-1.5 rounded-2xl border border-borda bg-fundo/60 p-1"
        >
          {OPCOES_TEMA.map(({ valor, rotulo, Icone }, indice) => {
            const ativo = tema === valor
            return (
              <button
                key={valor}
                type="button"
                role="radio"
                aria-checked={ativo}
                tabIndex={ativo ? 0 : -1}
                onClick={() => escolherTema(valor, rotulo)}
                onKeyDown={(e) => navegarRadios(e, indice, OPCOES_TEMA, escolherTema)}
                className={cn(
                  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-colors sm:text-sm',
                  ativo
                    ? 'bg-marca text-sobre-marca'
                    : 'text-texto-suave hover:bg-superficie hover:text-texto',
                )}
              >
                <Icone aria-hidden="true" className="size-4 shrink-0" />
                <span>{rotulo}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p id="rotulo-tamanho-texto" className="flex items-center gap-1.5 text-sm font-semibold text-texto">
          <Type aria-hidden="true" className="size-4 text-marca" />
          Tamanho do texto
        </p>
        <div
          role="radiogroup"
          aria-labelledby="rotulo-tamanho-texto"
          className="grid grid-cols-3 gap-1.5 rounded-2xl border border-borda bg-fundo/60 p-1"
        >
          {OPCOES_TEXTO.map(({ valor, rotulo }, indice) => {
            const ativo = tamanhoTexto === valor
            return (
              <button
                key={valor}
                type="button"
                role="radio"
                aria-checked={ativo}
                tabIndex={ativo ? 0 : -1}
                onClick={() => escolherTexto(valor, rotulo)}
                onKeyDown={(e) => navegarRadios(e, indice, OPCOES_TEXTO, escolherTexto)}
                className={cn(
                  'inline-flex min-h-11 items-center justify-center rounded-xl px-2 text-xs font-semibold transition-colors sm:text-sm',
                  ativo
                    ? 'bg-marca text-sobre-marca'
                    : 'text-texto-suave hover:bg-superficie hover:text-texto',
                )}
              >
                {rotulo}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <InterruptorAcessibilidade
          id="alto-contraste"
          titulo="Alto contraste"
          descricao="Reforça o contraste de textos, bordas e destaque do foco no teclado."
          ativo={altoContraste}
          aoAlternar={(proximo) => {
            definirAltoContraste(proximo)
            setAnuncio(proximo ? 'Alto contraste ativado.' : 'Alto contraste desativado.')
          }}
          Icone={Contrast}
        />

        <InterruptorAcessibilidade
          id="reduzir-animacoes"
          titulo="Reduzir animações"
          descricao="Desativa transições e movimentos na interface."
          ativo={reduzirAnimacoes}
          aoAlternar={(proximo) => {
            definirReduzirAnimacoes(proximo)
            setAnuncio(proximo ? 'Redução de animações ativada.' : 'Redução de animações desativada.')
          }}
          Icone={Sparkles}
        />
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {anuncio}
      </p>
    </Card>
  )
}
