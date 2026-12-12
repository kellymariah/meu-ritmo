import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Info } from 'lucide-react'
import { Button, SelectField, TextField } from '@/components/ui'
import { useHoje } from '@/hooks/useHoje'
import { somarDias } from '@/lib/datas'
import { useMetas } from '@/features/metas/useMetas'
import type { Meta, TipoMeta } from '@/features/metas/types'
import { SeletorTipo } from './components/SeletorTipo'
import { CAMPOS_INICIAIS, montarMeta, validar, type CamposFormulario, type Erros } from './formulario'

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

export function NovaMetaPage({ aoCriar }: { aoCriar: (meta: Meta) => void }) {
  const hoje = useHoje()
  const { adicionarMeta } = useMetas()
  const [tipo, setTipo] = useState<TipoMeta | null>(null)
  const [campos, setCampos] = useState<CamposFormulario>(CAMPOS_INICIAIS)
  const [erros, setErros] = useState<Erros>({})
  const [tentativas, setTentativas] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (tentativas > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [tentativas])

  const campo = <K extends keyof CamposFormulario>(nome: K) => ({
    value: campos[nome],
    erro: erros[nome],
    onChange: (e: { target: { value: string } }) => {
      setCampos((atual) => ({ ...atual, [nome]: e.target.value }))
      if (erros[nome]) setErros(({ [nome]: _removido, ...resto }) => resto)
    },
  })

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (!tipo) return
    const novosErros = validar(tipo, campos, hoje)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) {
      setTentativas((n) => n + 1)
      return
    }
    aoCriar(adicionarMeta(montarMeta(tipo, campos), hoje))
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs tracking-wide text-texto-suave uppercase">Nova meta</p>
        <h1 className="text-3xl font-semibold sm:text-4xl">O que você quer acompanhar?</h1>
      </header>

      <form ref={formRef} onSubmit={enviar} noValidate className="flex flex-col gap-8">
        <SeletorTipo
          valor={tipo}
          aoMudar={(novo) => {
            setTipo(novo)
            setErros({})
          }}
        />

        {tipo && (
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
                  min={somarDias(hoje, 1)}
                  {...campo('prazo')}
                />
                <TextField rotulo="Valor atual" inputMode="decimal" {...campo('valorInicial')} />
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
                <p className="flex gap-2 rounded-xl bg-diaria-suave p-3 text-sm text-diaria">
                  <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  A tarefa aparece no bloco Hoje e zera à meia-noite. Dias sem marcar não viram pendência.
                </p>
              </div>
            )}

            <p className="font-mono text-xs text-texto-suave">Você pode pausar a meta quando quiser.</p>
          </fieldset>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <a
            href="#/"
            className="inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-texto-suave hover:bg-superficie hover:text-texto"
          >
            Cancelar
          </a>
          <Button type="submit" disabled={!tipo}>
            Criar meta
          </Button>
        </div>
      </form>
    </div>
  )
}
