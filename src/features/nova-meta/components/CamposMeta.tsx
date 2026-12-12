import { Info } from 'lucide-react'
import { SelectField, TextField } from '@/components/ui'
import { somarDias, type DataISO } from '@/lib/datas'
import type { TipoMeta } from '@/features/metas/types'
import type { CamposFormulario, Erros } from '../formulario'

const OPCOES_PERIODO = [
  { valor: 'semana', rotulo: 'Por semana' },
  { valor: 'mes', rotulo: 'Por mês' },
]

const PLACEHOLDER_TITULO: Record<TipoMeta, string> = {
  quantitativa: 'Ex.: Reserva para a viagem',
  frequencia: 'Ex.: Treinar',
  financeira: 'Ex.: Delivery e lanches',
  diaria: 'Ex.: Ler 10 páginas',
}

interface CamposMetaProps {
  tipo: TipoMeta
  campos: CamposFormulario
  erros: Erros
  hoje: DataISO
  modo?: 'criar' | 'editar'
  aoAlterar: <K extends keyof CamposFormulario>(nome: K, valor: CamposFormulario[K]) => void
}

export function CamposMeta({
  tipo,
  campos,
  erros,
  hoje,
  modo = 'criar',
  aoAlterar,
}: CamposMetaProps) {
  const campo = <K extends keyof CamposFormulario>(nome: K) => ({
    value: campos[nome],
    erro: erros[nome],
    onChange: (e: { target: { value: string } }) => aoAlterar(nome, e.target.value as CamposFormulario[K]),
  })

  return (
    <fieldset className="flex flex-col gap-5 rounded-cartao bg-superficie p-4 ring-1 ring-borda sm:p-6">
      <legend className="sr-only">Detalhes da meta</legend>

      <TextField
        rotulo="Nome da meta"
        placeholder={PLACEHOLDER_TITULO[tipo]}
        autoComplete="off"
        maxLength={80}
        {...campo('titulo')}
      />

      {tipo === 'quantitativa' && (
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            rotulo="Unidade"
            dica="R$, kg, km, páginas…"
            list="sugestoes-unidade"
            autoComplete="off"
            maxLength={12}
            {...campo('unidade')}
          />
          <datalist id="sugestoes-unidade">
            {['R$', 'kg', 'km', 'páginas', 'horas'].map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
          <TextField
            rotulo="Prazo"
            type="date"
            min={modo === 'criar' ? somarDias(hoje, 1) : undefined}
            {...campo('prazo')}
          />
          <TextField
            rotulo={modo === 'editar' ? 'Valor inicial' : 'Valor atual'}
            inputMode="decimal"
            {...campo('valorInicial')}
          />
          <TextField rotulo="Valor alvo" inputMode="decimal" placeholder="Ex.: 3000" {...campo('valorAlvo')} />
        </div>
      )}

      {tipo === 'frequencia' && (
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField rotulo="Quantas vezes" inputMode="numeric" {...campo('vezes')} />
          <SelectField rotulo="Período" opcoes={OPCOES_PERIODO} {...campo('periodoFrequencia')} />
          <TextField
            rotulo="Minutos por vez"
            dica="Opcional"
            inputMode="numeric"
            placeholder="Ex.: 30"
            {...campo('duracaoMinutos')}
          />
        </div>
      )}

      {tipo === 'financeira' && (
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField
            rotulo="Categoria"
            list="sugestoes-categoria"
            autoComplete="off"
            placeholder="Ex.: Alimentação"
            {...campo('categoria')}
          />
          <datalist id="sugestoes-categoria">
            {['Alimentação', 'Mercado', 'Transporte', 'Lazer', 'Casa', 'Assinaturas'].map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <TextField rotulo="Limite (R$)" inputMode="decimal" placeholder="Ex.: 600" {...campo('limite')} />
          <SelectField rotulo="Período" opcoes={OPCOES_PERIODO} {...campo('periodoFinanceiro')} />
        </div>
      )}

      {tipo === 'diaria' && (
        <div className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              rotulo="Dividir em etapas no dia"
              dica="Opcional · ex.: 8 copos para 2 litros de água"
              inputMode="numeric"
              placeholder="Ex.: 8"
              {...campo('etapasDiaria')}
            />
            <TextField
              rotulo="Nome da etapa"
              dica="Opcional · padrão: etapas"
              list="sugestoes-etapa"
              autoComplete="off"
              maxLength={16}
              placeholder="Ex.: copos"
              {...campo('unidadeEtapa')}
            />
            <datalist id="sugestoes-etapa">
              {['copos', 'vezes', 'páginas', 'blocos'].map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>
          {modo === 'criar' && (
            <p className="flex gap-2 rounded-xl bg-diaria-suave p-3 text-sm text-diaria">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              A tarefa aparece no bloco Hoje e zera à meia-noite. Dias sem marcar não viram pendência.
            </p>
          )}
        </div>
      )}

      {modo === 'criar' && (
        <p className="font-mono text-xs text-texto-suave">Você pode pausar a meta quando quiser.</p>
      )}
    </fieldset>
  )
}
