import { ChevronRight, Pause, Play } from 'lucide-react'
import { urlDetalheMeta } from '@/app/rotas'
import { Card, IconButton, ProgressBar } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { DataISO } from '@/lib/datas'
import type { DadosRegistro } from '../contexto'
import { calcularProgresso } from '../logica/progresso'
import { calcularSequencia } from '../logica/sequencia'
import { TIPOS_META } from '../tipos'
import type { Meta, Registro } from '../types'
import { AcaoProgresso } from './AcaoProgresso'
import { SequenciaIndicador } from './SequenciaIndicador'

interface MetaCardProps {
  meta: Meta
  registros: Registro[]
  hoje: DataISO
  aoAlternarPausa: (metaId: string) => void
  aoRegistrarProgresso?: (metaId: string, dados?: DadosRegistro) => void
  aoDesfazerRegistro?: (metaId: string) => void
  aoAlternarTarefa?: (metaId: string) => void
  aoDefinirEtapas?: (metaId: string, quantidade: number) => void
}

export function MetaCard({
  meta,
  registros,
  hoje,
  aoAlternarPausa,
  aoRegistrarProgresso,
  aoDesfazerRegistro,
  aoAlternarTarefa,
  aoDefinirEtapas,
}: MetaCardProps) {
  const tipo = TIPOS_META[meta.tipo]
  const progresso = calcularProgresso(meta, registros, hoje)
  const sequencia = calcularSequencia(meta, registros, hoje)
  const pausada = meta.status === 'pausada'
  const idTitulo = `meta-${meta.id}-titulo`
  const registrosHoje = registros.filter((r) => r.metaId === meta.id && r.data === hoje)

  return (
    <Card aria-labelledby={idTitulo} className="flex flex-col gap-4">
      <header className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl',
            tipo.classes.fundoSuave,
            tipo.classes.texto,
          )}
        >
          <tipo.Icone aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className={cn('font-mono text-xs font-medium tracking-wide uppercase', tipo.classes.texto)}>
            {tipo.nome}
            {meta.tipo === 'financeira' && ` · ${meta.categoria}`}
          </p>
          <h3 id={idTitulo} className="mt-0.5 text-lg leading-snug font-semibold">
            <a href={urlDetalheMeta(meta.id)} className="hover:text-marca hover:underline">
              {meta.titulo}
            </a>
          </h3>
        </div>
        <IconButton
          icone={pausada ? Play : Pause}
          rotulo={pausada ? `Retomar ${meta.titulo}` : `Pausar ${meta.titulo}`}
          onClick={() => aoAlternarPausa(meta.id)}
          className="-mt-1 -mr-2"
        />
      </header>

      <div className="flex flex-col gap-2">
        <p className="text-base font-semibold text-texto">{progresso.resumo}</p>
        <ProgressBar
          valor={progresso.fracao}
          rotulo={`Progresso de ${meta.titulo}`}
          textoValor={progresso.resumo}
          classeBarra={pausada ? 'bg-borda-forte' : tipo.classes.barra}
          classeTrilho={pausada ? 'bg-fundo' : tipo.classes.fundoSuave}
        />
        <p className="font-mono text-xs text-texto-suave">{progresso.detalhe}</p>
      </div>

      {aoRegistrarProgresso && aoDesfazerRegistro && (
        <AcaoProgresso
          meta={meta}
          registrosHoje={registrosHoje}
          aoRegistrar={(dados) => aoRegistrarProgresso(meta.id, dados)}
          aoDesfazer={() => aoDesfazerRegistro(meta.id)}
          aoAlternarTarefa={aoAlternarTarefa ? () => aoAlternarTarefa(meta.id) : undefined}
          aoDefinirEtapas={aoDefinirEtapas ? (quantidade) => aoDefinirEtapas(meta.id, quantidade) : undefined}
        />
      )}

      <footer className="flex flex-wrap items-center justify-between gap-2">
        <SequenciaIndicador sequencia={sequencia} />
        <a
          href={urlDetalheMeta(meta.id)}
          aria-label={`Detalhes e histórico de ${meta.titulo}`}
          className="inline-flex min-h-9 items-center gap-0.5 rounded-full px-2 text-xs font-semibold text-texto-suave transition-colors hover:bg-fundo hover:text-marca"
        >
          Detalhes
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </a>
      </footer>
    </Card>
  )
}
