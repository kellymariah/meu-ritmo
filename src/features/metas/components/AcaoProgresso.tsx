import { useId, useState, type FormEvent } from 'react'
import { Check, Plus, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatarNumero, lerNumero } from '@/lib/formatar'
import type { DadosRegistro } from '../contexto'
import { etapasFeitasNoDia } from '../logica/diaria'
import { TIPOS_META } from '../tipos'
import type { Meta, Registro } from '../types'
import { ControleEtapasDiarias } from './ControleEtapasDiarias'

interface AcaoProgressoProps {
  meta: Meta
  registrosHoje: Registro[]
  aoRegistrar: (dados?: DadosRegistro) => void
  aoDesfazer: () => void
  aoAlternarTarefa?: () => void
  aoDefinirEtapas?: (quantidade: number) => void
}

export function AcaoProgresso({
  meta,
  registrosHoje,
  aoRegistrar,
  aoDesfazer,
  aoAlternarTarefa,
  aoDefinirEtapas,
}: AcaoProgressoProps) {
  const [aberto, setAberto] = useState(false)
  const [entrada, setEntrada] = useState('')
  const [erro, setErro] = useState<string>()
  const inputId = useId()
  const tipo = TIPOS_META[meta.tipo]
  const temRegistroHoje = registrosHoje.length > 0

  if (meta.status === 'pausada') return null

  if (meta.tipo === 'diaria') {
    if (meta.divisao && aoDefinirEtapas) {
      return (
        <div className="pt-1">
          <ControleEtapasDiarias
            titulo={meta.titulo}
            divisao={meta.divisao}
            feitas={etapasFeitasNoDia(meta, registrosHoje)}
            aoDefinir={aoDefinirEtapas}
          />
        </div>
      )
    }
    if (!aoAlternarTarefa) return null
    return (
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={aoAlternarTarefa}
          aria-pressed={temRegistroHoje}
          className={cn(
            'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
            temRegistroHoje
              ? 'border-diaria bg-diaria-suave text-diaria'
              : 'border-borda-forte bg-superficie text-texto hover:bg-fundo',
          )}
        >
          {temRegistroHoje ? (
            <>
              <Check aria-hidden="true" className="size-4" />
              Feita hoje
            </>
          ) : (
            <>
              <Plus aria-hidden="true" className="size-4" />
              Marcar hoje
            </>
          )}
        </button>
      </div>
    )
  }

  if (meta.tipo === 'frequencia') {
    const rotulo = meta.duracaoMinutos ? `Registrar (${meta.duracaoMinutos} min)` : 'Registrar hoje'
    return (
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => aoRegistrar()}
          className={cn(
            'inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors hover:opacity-90',
            tipo.classes.fundoSuave,
            tipo.classes.texto,
          )}
        >
          <Plus aria-hidden="true" className="size-4" />
          {rotulo}
        </button>
        {temRegistroHoje && (
          <button
            type="button"
            onClick={aoDesfazer}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-texto-suave transition-colors hover:bg-fundo hover:text-texto"
          >
            <Undo2 aria-hidden="true" className="size-3.5" />
            Desfazer
          </button>
        )}
      </div>
    )
  }

  const ehFinanceira = meta.tipo === 'financeira'
  const rotuloBotao = ehFinanceira ? 'Registrar gasto' : 'Atualizar valor'
  const rotuloCampo = ehFinanceira ? 'Valor gasto (R$)' : `Valor atual (${meta.unidade})`
  const placeholder = ehFinanceira
    ? 'Ex.: 45,90'
    : meta.unidade === 'R$'
      ? 'Ex.: 1500'
      : `Ex.: ${formatarNumero(meta.valorAlvo)}`

  function fechar() {
    setAberto(false)
    setEntrada('')
    setErro(undefined)
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const valor = lerNumero(entrada)
    if (valor === undefined) {
      setErro('Informe um número.')
      return
    }
    if (ehFinanceira && valor <= 0) {
      setErro('Informe um valor maior que zero.')
      return
    }
    aoRegistrar({ valor })
    fechar()
  }

  if (!aberto) {
    return (
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => setAberto(true)}
          className={cn(
            'inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors hover:opacity-90',
            tipo.classes.fundoSuave,
            tipo.classes.texto,
          )}
        >
          <Plus aria-hidden="true" className="size-4" />
          {rotuloBotao}
        </button>
        {temRegistroHoje && (
          <button
            type="button"
            onClick={aoDesfazer}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-texto-suave transition-colors hover:bg-fundo hover:text-texto"
          >
            <Undo2 aria-hidden="true" className="size-3.5" />
            Desfazer
          </button>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-2.5 rounded-2xl bg-fundo p-3">
      <div className="flex flex-col gap-1">
        <label htmlFor={inputId} className="text-xs font-semibold text-texto">
          {rotuloCampo}
        </label>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoFocus
          value={entrada}
          placeholder={placeholder}
          aria-invalid={erro ? true : undefined}
          onChange={(e) => {
            setEntrada(e.target.value)
            if (erro) setErro(undefined)
          }}
          className="min-h-11 w-full rounded-xl border border-borda-forte bg-superficie px-3 py-2 text-base text-texto placeholder:text-texto-suave aria-invalid:border-erro"
        />
        {erro && <p className="text-xs font-medium text-erro">{erro}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button variante="fantasma" onClick={fechar} className="px-3.5">
          Cancelar
        </Button>
        <Button type="submit" className="px-4">
          Salvar
        </Button>
      </div>
    </form>
  )
}
