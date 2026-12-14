import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { Badge, Button, Card, ProgressBar } from '@/components/ui'
import { useHoje } from '@/hooks/useHoje'
import { cn } from '@/lib/cn'
import { formatarDataCurta } from '@/lib/formatar'
import { CamposMeta } from '@/features/nova-meta/components/CamposMeta'
import { camposDeMeta, montarMeta, validar, type CamposFormulario, type Erros } from '@/features/nova-meta/formulario'
import { AcaoProgresso } from './components/AcaoProgresso'
import { HistoricoMeta } from './components/HistoricoMeta'
import { SequenciaIndicador } from './components/SequenciaIndicador'
import { calcularProgresso } from './logica/progresso'
import { calcularSequencia } from './logica/sequencia'
import { TIPOS_META } from './tipos'
import { useMetas } from './useMetas'

interface MetaDetalhePageProps {
  metaId: string
  aoExcluir: (titulo: string) => void
}

export function MetaDetalhePage({ metaId, aoExcluir }: MetaDetalhePageProps) {
  const hoje = useHoje()
  const {
    metas,
    registros,
    editarMeta,
    excluirMeta,
    alternarPausa,
    alternarTarefa,
    definirEtapasTarefa,
    registrarProgresso,
    desfazerUltimoRegistro,
    excluirRegistro,
  } = useMetas()

  const meta = metas.find((m) => m.id === metaId)
  const [editando, setEditando] = useState(false)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [aviso, setAviso] = useState<string>()
  const [campos, setCampos] = useState<CamposFormulario | null>(null)
  const [erros, setErros] = useState<Erros>({})
  const [tentativas, setTentativas] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    setEditando(false)
    setConfirmandoExclusao(false)
    setAviso(undefined)
    setErros({})
  }, [metaId])

  useEffect(() => {
    if (tentativas > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [tentativas])

  if (!meta) {
    return (
      <div className="flex flex-col gap-6">
        <a
          href="#/metas"
          className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-marca hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Voltar para metas
        </a>
        <Card className="flex flex-col items-start gap-4">
          <h1 className="text-2xl font-semibold">Meta não encontrada</h1>
          <p className="text-sm text-texto-suave">
            Essa meta pode ter sido excluída ou o endereço não existe mais.
          </p>
          <a
            href="#/metas"
            className="inline-flex min-h-11 items-center rounded-full bg-marca px-5 text-sm font-semibold text-sobre-marca hover:bg-marca-escura"
          >
            Ver suas metas
          </a>
        </Card>
      </div>
    )
  }

  const tipo = TIPOS_META[meta.tipo]
  const pausada = meta.status === 'pausada'
  const registrosDaMeta = registros.filter((r) => r.metaId === meta.id)
  const registrosHoje = registrosDaMeta.filter((r) => r.data === hoje)
  const progresso = calcularProgresso(meta, registros, hoje)
  const sequencia = calcularSequencia(meta, registros, hoje)

  function abrirEdicao() {
    if (!meta) return
    setCampos(camposDeMeta(meta))
    setErros({})
    setConfirmandoExclusao(false)
    setAviso(undefined)
    setEditando(true)
  }

  function aoAlterar<K extends keyof CamposFormulario>(nome: K, valor: CamposFormulario[K]) {
    setCampos((atual) => (atual ? { ...atual, [nome]: valor } : atual))
    if (erros[nome]) setErros(({ [nome]: _removido, ...resto }) => resto)
  }

  function salvarEdicao(evento: FormEvent) {
    evento.preventDefault()
    if (!meta || !campos) return
    const novosErros = validar(meta.tipo, campos, hoje, 'editar')
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) {
      setTentativas((n) => n + 1)
      return
    }
    editarMeta(meta.id, montarMeta(meta.tipo, campos))
    setEditando(false)
    setAviso('Alterações salvas.')
  }

  function confirmarExclusao() {
    if (!meta) return
    const titulo = meta.titulo
    excluirMeta(meta.id)
    aoExcluir(titulo)
  }

  return (
    <div className="flex flex-col gap-6">
      <a
        href="#/metas"
        className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-marca hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar para metas
      </a>

      <header className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-2xl',
            tipo.classes.fundoSuave,
            tipo.classes.texto,
          )}
        >
          <tipo.Icone aria-hidden="true" className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={cn('font-mono text-xs font-medium tracking-wide uppercase', tipo.classes.texto)}>
              {tipo.nome}
              {meta.tipo === 'financeira' && ` · ${meta.categoria}`}
            </p>
            {pausada && <Badge>Em pausa</Badge>}
          </div>
          <h1 className="mt-1 text-2xl leading-tight font-semibold sm:text-3xl">{meta.titulo}</h1>
          <p className="mt-1 font-mono text-xs text-texto-suave">
            Criada em {formatarDataCurta(meta.criadaEm)}
          </p>
        </div>
      </header>

      {aviso && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-2xl bg-marca-suave px-4 py-3 text-sm font-medium text-marca"
        >
          <CheckCircle2 aria-hidden="true" className="size-5 shrink-0" />
          {aviso}
        </p>
      )}

      <Card className="flex flex-col gap-4">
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

        <AcaoProgresso
          meta={meta}
          registrosHoje={registrosHoje}
          aoRegistrar={(dados) => registrarProgresso(meta.id, hoje, dados)}
          aoDesfazer={() => desfazerUltimoRegistro(meta.id, hoje)}
          aoAlternarTarefa={() => alternarTarefa(meta.id, hoje)}
          aoDefinirEtapas={(quantidade) => definirEtapasTarefa(meta.id, hoje, quantidade)}
        />

        <footer>
          <SequenciaIndicador sequencia={sequencia} />
        </footer>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Button variante="secundario" onClick={() => alternarPausa(meta.id, hoje)}>
          {pausada ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
          {pausada ? 'Retomar' : 'Pausar'}
        </Button>
        <Button
          variante="secundario"
          onClick={() => (editando ? setEditando(false) : abrirEdicao())}
          aria-expanded={editando}
        >
          <Pencil aria-hidden="true" className="size-4" />
          {editando ? 'Fechar edição' : 'Editar'}
        </Button>
        <Button
          variante="fantasma"
          onClick={() => {
            setEditando(false)
            setConfirmandoExclusao((atual) => !atual)
          }}
          aria-expanded={confirmandoExclusao}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Excluir
        </Button>
      </div>

      {confirmandoExclusao && (
        <Card role="region" aria-label="Confirmar exclusão" className="flex flex-col gap-4 border-borda-forte">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">Excluir “{meta.titulo}”?</h2>
            <p className="text-sm text-texto-suave">
              {registrosDaMeta.length === 0
                ? 'A meta será removida deste dispositivo.'
                : registrosDaMeta.length === 1
                  ? 'A meta e o registro dela serão removidos deste dispositivo.'
                  : `A meta e os ${registrosDaMeta.length} registros dela serão removidos deste dispositivo.`}
            </p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variante="secundario" onClick={() => setConfirmandoExclusao(false)}>
              Cancelar
            </Button>
            <Button
              onClick={confirmarExclusao}
              className="bg-frequencia text-sobre-marca hover:opacity-90"
            >
              Excluir meta
            </Button>
          </div>
        </Card>
      )}

      {editando && campos && (
        <form ref={formRef} onSubmit={salvarEdicao} noValidate className="flex flex-col gap-4">
          <CamposMeta
            tipo={meta.tipo}
            campos={campos}
            erros={erros}
            hoje={hoje}
            modo="editar"
            aoAlterar={aoAlterar}
          />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variante="fantasma" onClick={() => setEditando(false)}>
              Cancelar
            </Button>
            <Button type="submit">Salvar alterações</Button>
          </div>
        </form>
      )}

      <HistoricoMeta
        meta={meta}
        registros={registrosDaMeta}
        hoje={hoje}
        aoExcluirRegistro={excluirRegistro}
      />
    </div>
  )
}
