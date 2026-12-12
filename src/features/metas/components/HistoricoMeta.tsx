import { Trash2 } from 'lucide-react'
import { Card, IconButton } from '@/components/ui'
import { somarDias, type DataISO } from '@/lib/datas'
import { formatarComUnidadeRegistro, formatarDataCurta, formatarMoedaRegistro } from '@/lib/formatar'
import type { Meta, Registro } from '../types'

interface HistoricoMetaProps {
  meta: Meta
  registros: Registro[]
  hoje: DataISO
  aoExcluirRegistro: (registroId: string) => void
}

function rotuloData(data: DataISO, hoje: DataISO): string {
  const curta = formatarDataCurta(data)
  if (data === hoje) return `Hoje · ${curta}`
  if (data === somarDias(hoje, -1)) return `Ontem · ${curta}`
  if (data.slice(0, 4) !== hoje.slice(0, 4)) return `${curta} de ${data.slice(0, 4)}`
  return curta
}

function descreverRegistro(meta: Meta, registro: Registro): string {
  switch (meta.tipo) {
    case 'quantitativa':
      return registro.valor !== undefined ? formatarComUnidadeRegistro(registro.valor, meta.unidade) : 'Registro'
    case 'frequencia':
      return registro.duracaoMinutos ? `Sessão · ${registro.duracaoMinutos} min` : 'Sessão registrada'
    case 'financeira':
      return registro.valor !== undefined ? formatarMoedaRegistro(registro.valor) : 'Gasto registrado'
    case 'diaria': {
      if (meta.divisao) {
        const feitas = Math.min(meta.divisao.total, Math.max(0, registro.valor ?? meta.divisao.total))
        const concluida = feitas >= meta.divisao.total
        return `${feitas} de ${meta.divisao.total} ${meta.divisao.unidade}${concluida ? ' · concluída' : ''}`
      }
      return 'Concluída'
    }
  }
}

export function HistoricoMeta({ meta, registros, hoje, aoExcluirRegistro }: HistoricoMetaProps) {
  const ordenados = registros
    .map((registro, indice) => ({ registro, indice }))
    .sort((a, b) => {
      if (a.registro.data !== b.registro.data) return a.registro.data < b.registro.data ? 1 : -1
      return b.indice - a.indice
    })

  return (
    <section aria-labelledby="historico-titulo" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="historico-titulo" className="text-xl font-semibold">
          Histórico
        </h2>
        <span className="font-mono text-xs text-texto-suave">
          {ordenados.length} {ordenados.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      {ordenados.length === 0 ? (
        <Card>
          <p className="text-sm text-texto-suave">
            Nenhum registro ainda. Quando você registrar progresso, ele aparece aqui.
          </p>
        </Card>
      ) : (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-borda">
            {ordenados.map(({ registro }) => {
              const dataTexto = rotuloData(registro.data, hoje)
              const valorTexto = descreverRegistro(meta, registro)
              return (
                <li
                  key={registro.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-texto">{valorTexto}</p>
                    <p className="font-mono text-xs text-texto-suave">{dataTexto}</p>
                  </div>
                  <IconButton
                    icone={Trash2}
                    rotulo={`Remover registro de ${dataTexto} (${valorTexto})`}
                    onClick={() => aoExcluirRegistro(registro.id)}
                    className="-mr-2"
                  />
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </section>
  )
}
