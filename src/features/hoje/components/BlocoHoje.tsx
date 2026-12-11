import { ProgressBar } from '@/components/ui'
import type { DataISO } from '@/lib/datas'
import { formatarDataLonga, plural } from '@/lib/formatar'
import { diariaConcluidaNoDia } from '@/features/metas/logica/diaria'
import { useMetas } from '@/features/metas/useMetas'
import type { MetaDiaria } from '@/features/metas/types'
import { TarefaDoDia } from './TarefaDoDia'

export function BlocoHoje({ hoje }: { hoje: DataISO }) {
  const { metas, registros, alternarTarefa, definirEtapasTarefa } = useMetas()
  const diarias = metas.filter((m): m is MetaDiaria => m.tipo === 'diaria')
  const ativas = diarias.filter((m) => m.status === 'ativa')
  const emPausa = diarias.length - ativas.length
  const feitas = ativas.filter((m) =>
    diariaConcluidaNoDia(
      m,
      registros.filter((r) => r.metaId === m.id && r.data === hoje),
    ),
  ).length

  return (
    <section aria-labelledby="hoje-titulo" className="rounded-cartao bg-superficie p-4 shadow-sm ring-1 ring-borda sm:p-5">
      <header className="mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 id="hoje-titulo" className="text-2xl font-semibold">
            Hoje
          </h2>
          <p className="font-mono text-xs text-texto-suave first-letter:uppercase">{formatarDataLonga(hoje)}</p>
        </div>
        {ativas.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p aria-live="polite" className="font-mono text-xs text-texto-suave">
              {feitas === ativas.length ? 'Tudo feito por hoje' : `${feitas} de ${ativas.length} feitas`}
            </p>
            <ProgressBar
              valor={feitas / ativas.length}
              rotulo="Tarefas de hoje"
              textoValor={`${feitas} de ${ativas.length} tarefas feitas`}
              classeBarra="bg-diaria"
              classeTrilho="bg-diaria-suave"
            />
          </div>
        )}
      </header>

      {ativas.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {ativas.map((meta) => (
            <TarefaDoDia
              key={meta.id}
              meta={meta}
              registros={registros}
              hoje={hoje}
              aoAlternar={(id) => alternarTarefa(id, hoje)}
              aoDefinirEtapas={(id, quantidade) => definirEtapasTarefa(id, hoje, quantidade)}
            />
          ))}
        </ul>
      ) : (
        <p className="text-texto-suave">
          Nenhuma tarefa para hoje. <a href="#/nova" className="font-semibold text-marca underline">Criar uma tarefa diária</a>
        </p>
      )}

      <p className="mt-4 font-mono text-xs text-texto-suave">
        As tarefas zeram à meia-noite. Nada fica acumulado.
        {emPausa > 0 && ` · ${plural(emPausa, 'tarefa em pausa', 'tarefas em pausa')}`}
      </p>
    </section>
  )
}
