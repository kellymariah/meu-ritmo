import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { urlDetalheMeta } from '@/app/rotas'
import { Badge, Button, Card, IconButton, ProgressBar } from '@/components/ui'
import { useHoje } from '@/hooks/useHoje'
import { cn } from '@/lib/cn'
import { intervaloAnterior, intervaloDe } from '@/features/metas/logica/periodos'
import { TIPOS_META } from '@/features/metas/tipos'
import { useMetas } from '@/features/metas/useMetas'
import {
  calcularResumoPeriodo,
  formatarIntervaloRevisao,
  proximoIntervalo,
} from './logica/resumoPeriodo'
import {
  SENTIMENTOS_REVISAO,
  type PeriodoRevisao,
  type SentimentoRevisao,
} from './types'

const ROTULO_SENTIMENTO: Record<SentimentoRevisao, string> = {
  leve: 'Leve',
  constante: 'Constante',
  corrido: 'Corrido',
  recomeco: 'Recomeço',
}

export function RevisaoPage() {
  const hoje = useHoje()
  const { metas, registros, revisoes, salvarRevisao, excluirRevisao } = useMetas()

  const [periodo, setPeriodo] = useState<PeriodoRevisao>('semana')
  const [referencia, setReferencia] = useState(hoje)

  const intervaloAtual = intervaloDe(hoje, periodo)
  const intervalo = intervaloDe(referencia, periodo)
  const estaNoAtual = intervalo.inicio === intervaloAtual.inicio

  const revisaoExistente = revisoes.find(
    (r) => r.periodo === periodo && r.inicio === intervalo.inicio,
  )

  const [sentimento, setSentimento] = useState<SentimentoRevisao | undefined>(
    revisaoExistente?.sentimento,
  )
  const [funcionou, setFuncionou] = useState(revisaoExistente?.funcionou ?? '')
  const [ajustar, setAjustar] = useState(revisaoExistente?.ajustar ?? '')
  const [erro, setErro] = useState<string>()
  const [aviso, setAviso] = useState<string>()

  useEffect(() => {
    setSentimento(revisaoExistente?.sentimento)
    setFuncionou(revisaoExistente?.funcionou ?? '')
    setAjustar(revisaoExistente?.ajustar ?? '')
    setErro(undefined)
  }, [
    periodo,
    intervalo.inicio,
    revisaoExistente?.id,
    revisaoExistente?.sentimento,
    revisaoExistente?.funcionou,
    revisaoExistente?.ajustar,
  ])

  useEffect(() => {
    setAviso(undefined)
  }, [periodo, intervalo.inicio])

  const resumo = calcularResumoPeriodo(metas, registros, intervalo, periodo, hoje)

  function trocarPeriodo(novo: PeriodoRevisao) {
    setPeriodo(novo)
    setReferencia(hoje)
  }

  function irAnterior() {
    setReferencia(intervaloAnterior(intervalo, periodo).inicio)
  }

  function irProximo() {
    if (estaNoAtual) return
    const proximo = proximoIntervalo(intervalo, periodo)
    setReferencia(proximo.inicio > intervaloAtual.inicio ? hoje : proximo.inicio)
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const funcionouLimpo = funcionou.trim()
    const ajustarLimpo = ajustar.trim()
    if (!sentimento && !funcionouLimpo && !ajustarLimpo) {
      setErro('Escolha como foi o ritmo ou escreva ao menos uma anotação antes de salvar.')
      return
    }
    setErro(undefined)
    salvarRevisao(
      {
        periodo,
        inicio: intervalo.inicio,
        fim: intervalo.fim,
        ...(sentimento ? { sentimento } : {}),
        funcionou: funcionouLimpo,
        ajustar: ajustarLimpo,
      },
      hoje,
    )
    setAviso(revisaoExistente ? 'Revisão atualizada.' : 'Revisão salva.')
  }

  const revisoesOrdenadas = [...revisoes].sort((a, b) => {
    if (a.inicio !== b.inicio) return a.inicio < b.inicio ? 1 : -1
    return a.periodo === 'mes' && b.periodo === 'semana' ? -1 : 1
  })

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <p className="font-mono text-xs tracking-wide text-texto-suave uppercase">Revisão</p>
        <h1 className="text-3xl font-semibold sm:text-4xl">Olhar para o seu ritmo</h1>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Tipo de revisão"
          className="inline-grid grid-cols-2 rounded-full bg-superficie p-1 ring-1 ring-borda"
        >
          {(
            [
              { valor: 'semana', rotulo: 'Semanal' },
              { valor: 'mes', rotulo: 'Mensal' },
            ] as const
          ).map((opcao) => {
            const ativo = periodo === opcao.valor
            return (
              <button
                key={opcao.valor}
                type="button"
                aria-pressed={ativo}
                onClick={() => trocarPeriodo(opcao.valor)}
                className={cn(
                  'min-h-10 rounded-full px-5 text-sm font-semibold transition-colors',
                  ativo ? 'bg-marca text-sobre-marca' : 'text-texto-suave hover:text-texto',
                )}
              >
                {opcao.rotulo}
              </button>
            )
          })}
        </div>

        <div className="flex items-center justify-between gap-2 rounded-full bg-superficie px-2 py-1 ring-1 ring-borda sm:justify-end">
          <IconButton
            icone={ChevronLeft}
            rotulo={periodo === 'semana' ? 'Semana anterior' : 'Mês anterior'}
            onClick={irAnterior}
          />
          <div className="min-w-36 text-center">
            <p className="text-sm font-semibold text-texto">{resumo.rotulo}</p>
            {resumo.subtitulo && (
              <p className="font-mono text-[11px] text-texto-suave">{resumo.subtitulo}</p>
            )}
          </div>
          <IconButton
            icone={ChevronRight}
            rotulo={periodo === 'semana' ? 'Próxima semana' : 'Próximo mês'}
            onClick={irProximo}
            disabled={estaNoAtual}
            className="disabled:cursor-not-allowed disabled:opacity-35"
          />
        </div>
      </div>

      <section aria-labelledby="resumo-ciclo-titulo" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="resumo-ciclo-titulo" className="text-xl font-semibold">
            Resumo do ciclo
          </h2>
          <div className="flex flex-wrap gap-2 font-mono text-xs text-texto-suave">
            <span>
              {resumo.diasComRegistro} {resumo.diasComRegistro === 1 ? 'dia com registro' : 'dias com registro'}
            </span>
            <span>·</span>
            <span>
              {resumo.totalRegistros} {resumo.totalRegistros === 1 ? 'registro' : 'registros'}
            </span>
          </div>
        </div>

        {resumo.itens.length === 0 ? (
          <Card>
            <p className="text-sm text-texto-suave">
              Nenhuma meta estava ativa neste ciclo. Você pode avançar para um período mais recente ou criar uma meta.
            </p>
          </Card>
        ) : (
          <Card className="p-0 sm:p-0">
            <ul className="divide-y divide-borda">
              {resumo.itens.map(({ meta, pausada, fracao, resumo: textoResumo, detalhe }) => {
                const tipo = TIPOS_META[meta.tipo]
                return (
                  <li key={meta.id} className="flex flex-col gap-2.5 px-4 py-4 sm:px-6">
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-xl',
                          tipo.classes.fundoSuave,
                          tipo.classes.texto,
                        )}
                      >
                        <tipo.Icone aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                          <a
                            href={urlDetalheMeta(meta.id)}
                            className="font-semibold text-texto hover:text-marca hover:underline"
                          >
                            {meta.titulo}
                          </a>
                          <span className="text-sm font-semibold text-texto">{textoResumo}</span>
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-texto-suave">{detalhe}</p>
                      </div>
                    </div>
                    {fracao !== null && (
                      <ProgressBar
                        valor={fracao}
                        rotulo={`Resumo de ${meta.titulo} em ${resumo.rotulo}`}
                        textoValor={textoResumo}
                        classeBarra={pausada ? 'bg-borda-forte' : tipo.classes.barra}
                        classeTrilho={pausada ? 'bg-fundo' : tipo.classes.fundoSuave}
                      />
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
        )}
      </section>

      <section aria-labelledby="reflexao-titulo" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="reflexao-titulo" className="text-xl font-semibold">
            Reflexão do ciclo
          </h2>
          <p className="text-sm text-texto-suave">
            Sem nota nem cobrança — apenas o que ajuda a ajustar o próximo passo.
          </p>
        </div>

        {aviso && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-2xl bg-marca-suave px-4 py-3 text-sm font-medium text-marca"
          >
            <CheckCircle2 aria-hidden="true" className="size-5 shrink-0" />
            {aviso}
          </p>
        )}

        <Card>
          <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-texto">Como foi o ritmo? (opcional)</span>
              <div role="group" aria-label="Como foi o ritmo" className="flex flex-wrap gap-2">
                {SENTIMENTOS_REVISAO.map((item) => {
                  const selecionado = sentimento === item.valor
                  return (
                    <button
                      key={item.valor}
                      type="button"
                      aria-pressed={selecionado}
                      onClick={() => {
                        setSentimento(selecionado ? undefined : item.valor)
                        setErro(undefined)
                      }}
                      className={cn(
                        'min-h-10 rounded-full border px-4 text-sm font-medium transition-colors',
                        selecionado
                          ? 'border-marca bg-marca-suave text-marca'
                          : 'border-borda-forte bg-superficie text-texto-suave hover:bg-fundo hover:text-texto',
                      )}
                    >
                      {item.rotulo}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="revisao-funcionou" className="text-sm font-semibold text-texto">
                O que funcionou bem?
              </label>
              <textarea
                id="revisao-funcionou"
                rows={3}
                value={funcionou}
                onChange={(e) => {
                  setFuncionou(e.target.value)
                  setErro(undefined)
                }}
                placeholder="Ex.: deixar a garrafa perto da mesa ajudou nos copos de água"
                className="w-full rounded-xl border border-borda-forte bg-superficie px-3.5 py-2.5 text-base text-texto placeholder:text-texto-suave/70 focus:border-marca"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="revisao-ajustar" className="text-sm font-semibold text-texto">
                O que quer ajustar para o próximo ciclo?
              </label>
              <textarea
                id="revisao-ajustar"
                rows={3}
                value={ajustar}
                onChange={(e) => {
                  setAjustar(e.target.value)
                  setErro(undefined)
                }}
                placeholder="Ex.: pausar uma meta na semana corrida ou reduzir a frequência"
                className="w-full rounded-xl border border-borda-forte bg-superficie px-3.5 py-2.5 text-base text-texto placeholder:text-texto-suave/70 focus:border-marca"
              />
            </div>

            {erro && (
              <p role="alert" className="text-sm font-medium text-frequencia">
                {erro}
              </p>
            )}

            <div className="flex justify-end">
              <Button type="submit">
                {revisaoExistente ? 'Atualizar revisão' : 'Salvar revisão'}
              </Button>
            </div>
          </form>
        </Card>
      </section>

      <section aria-labelledby="revisoes-salvas-titulo" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="revisoes-salvas-titulo" className="text-xl font-semibold">
            Revisões salvas
          </h2>
          <span className="font-mono text-xs text-texto-suave">
            {revisoesOrdenadas.length} {revisoesOrdenadas.length === 1 ? 'revisão' : 'revisões'}
          </span>
        </div>

        {revisoesOrdenadas.length === 0 ? (
          <Card>
            <p className="text-sm text-texto-suave">
              Suas revisões semanais e mensais salvas vão aparecer aqui para você acompanhar sua evolução.
            </p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {revisoesOrdenadas.map((item) => {
              const { rotulo } = formatarIntervaloRevisao(
                { inicio: item.inicio, fim: item.fim },
                item.periodo,
                hoje,
              )
              return (
                <li key={item.id}>
                  <Card className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{item.periodo === 'semana' ? 'Semanal' : 'Mensal'}</Badge>
                        {item.sentimento && (
                          <Badge className="bg-marca-suave text-marca">
                            {ROTULO_SENTIMENTO[item.sentimento]}
                          </Badge>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setPeriodo(item.periodo)
                            setReferencia(item.inicio)
                          }}
                          className="font-mono text-xs font-medium text-texto-suave hover:text-marca hover:underline"
                        >
                          {rotulo}
                        </button>
                      </div>
                      <IconButton
                        icone={Trash2}
                        rotulo={`Remover revisão ${item.periodo === 'semana' ? 'semanal' : 'mensal'} de ${rotulo}`}
                        onClick={() => excluirRevisao(item.id)}
                        className="-mt-2 -mr-2"
                      />
                    </div>

                    {item.funcionou && (
                      <div className="flex flex-col gap-0.5">
                        <p className="font-mono text-xs text-texto-suave uppercase">Funcionou bem</p>
                        <p className="text-sm text-texto">{item.funcionou}</p>
                      </div>
                    )}

                    {item.ajustar && (
                      <div className="flex flex-col gap-0.5">
                        <p className="font-mono text-xs text-texto-suave uppercase">Ajustar</p>
                        <p className="text-sm text-texto">{item.ajustar}</p>
                      </div>
                    )}
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
