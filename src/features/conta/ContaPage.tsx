import { useState, type FormEvent } from 'react'
import { Cloud, CloudOff, LogOut, Mail, RefreshCw, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import { Badge, Button, Card, TextField } from '@/components/ui'
import { useMetas } from '@/features/metas/useMetas'
import { PainelAparenciaAcessibilidade } from '@/features/preferencias/PainelAparenciaAcessibilidade'
import { useAuth } from './useAuth'

type ModoFormulario = 'entrar' | 'criar' | 'recuperar'

function formatarHorarioSync(iso?: string): string | null {
  if (!iso) return null
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return null
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(data)
}

export function ContaPage() {
  const {
    configurado,
    carregando,
    usuario,
    entrarComEmail,
    criarContaComEmail,
    entrarComGoogle,
    enviarRecuperacaoSenha,
    sair,
    excluirConta,
  } = useAuth()
  const {
    metas,
    registros,
    revisoes,
    statusSincronizacao,
    ultimaSincronizacao,
    erroSincronizacao,
    conflitoSincronizacao,
    pendenciasNaoSincronizadas,
    sincronizarAgora,
    recarregarDaNuvem,
    sobrescreverNuvem,
  } = useMetas()

  const [modo, setModo] = useState<ModoFormulario>('entrar')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [confirmandoSaida, setConfirmandoSaida] = useState(false)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)
  const [erroExclusao, setErroExclusao] = useState<string>()
  const [erro, setErro] = useState<string>()
  const [mensagem, setMensagem] = useState<string>()

  function trocarModo(novo: ModoFormulario) {
    setModo(novo)
    setErro(undefined)
    setMensagem(undefined)
  }

  async function aoEnviar(e: FormEvent) {
    e.preventDefault()
    setErro(undefined)
    setMensagem(undefined)

    const emailLimpo = email.trim()
    if (!emailLimpo || !emailLimpo.includes('@')) {
      setErro('Informe um e-mail válido.')
      return
    }

    if (modo === 'recuperar') {
      setEnviando(true)
      const res = await enviarRecuperacaoSenha(emailLimpo)
      setEnviando(false)
      if (res.erro) {
        setErro(res.erro)
      } else {
        setMensagem('Enviamos um link de redefinição para o seu e-mail.')
      }
      return
    }

    if (senha.length < 6) {
      setErro('A senha precisa ter pelo menos 6 caracteres.')
      return
    }

    if (modo === 'criar' && senha !== confirmarSenha) {
      setErro('As senhas não conferem.')
      return
    }

    setEnviando(true)
    if (modo === 'entrar') {
      const res = await entrarComEmail(emailLimpo, senha)
      setEnviando(false)
      if (res.erro) {
        setErro(res.erro)
      } else {
        setSenha('')
        setConfirmarSenha('')
      }
    } else {
      const res = await criarContaComEmail(emailLimpo, senha)
      setEnviando(false)
      if (res.erro) {
        setErro(res.erro)
      } else {
        setSenha('')
        setConfirmarSenha('')
        if (res.precisaConfirmarEmail) {
          setMensagem(
            'Conta criada. Verifique seu e-mail para confirmar o cadastro e depois entre por aqui.',
          )
        }
      }
    }
  }

  async function aoEntrarComGoogle() {
    setErro(undefined)
    setMensagem(undefined)
    setEnviando(true)
    const res = await entrarComGoogle()
    setEnviando(false)
    if (res.erro) setErro(res.erro)
  }

  const temAlteracoesPendentes =
    pendenciasNaoSincronizadas ||
    statusSincronizacao === 'erro' ||
    statusSincronizacao === 'sincronizando'

  async function executarSaida() {
    setEnviando(true)
    setConfirmandoSaida(false)
    setConfirmandoExclusao(false)
    setErroExclusao(undefined)
    setEmail('')
    setSenha('')
    setConfirmarSenha('')
    setErro(undefined)
    setMensagem(undefined)
    await sair()
    setEnviando(false)
  }

  async function executarExclusaoConta() {
    setEnviando(true)
    setErroExclusao(undefined)
    const res = await excluirConta()
    setEnviando(false)
    if (res.erro) {
      setErroExclusao(res.erro)
      return
    }
    setConfirmandoExclusao(false)
    setConfirmandoSaida(false)
    setEmail('')
    setSenha('')
    setConfirmarSenha('')
    setErro(undefined)
    setMensagem('Sua conta e seus dados foram excluídos permanentemente.')
  }

  function aoClicarSair() {
    if (temAlteracoesPendentes) {
      setConfirmandoSaida(true)
      return
    }
    void executarSaida()
  }

  const horarioSync = formatarHorarioSync(ultimaSincronizacao)

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-texto">Conta</h1>
        <p className="text-sm text-texto-suave">
          Crie uma conta para guardar suas metas na nuvem e continuar de onde parou em qualquer
          aparelho.
        </p>
      </header>

      {!configurado ? (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <CloudOff aria-hidden="true" className="size-5 text-texto-suave" />
            <h2 className="font-serif text-lg font-bold text-texto">Modo apenas neste aparelho</h2>
          </div>
          <p className="text-sm leading-relaxed text-texto-suave">
            A sincronização na nuvem ainda não foi conectada a um projeto Supabase nesta publicação.
            Enquanto isso, suas metas, registros e revisões continuam salvos localmente neste
            navegador.
          </p>
          <p className="font-mono text-xs text-texto-suave">
            Neste aparelho: {metas.length} metas · {registros.length} registros · {revisoes.length}{' '}
            revisões
          </p>
        </Card>
      ) : carregando ? (
        <Card>
          <p className="text-sm text-texto-suave">Verificando sua sessão…</p>
        </Card>
      ) : usuario ? (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-marca-suave text-marca">
                  <UserRound aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-texto-suave">Conectado como</p>
                  <p className="truncate font-semibold text-texto">{usuario.email}</p>
                </div>
              </div>

              {statusSincronizacao === 'sincronizado' && (
                <Badge className="bg-marca-suave text-marca">
                  <Cloud aria-hidden="true" className="size-3.5" />
                  Sincronizado
                </Badge>
              )}
              {statusSincronizacao === 'sincronizando' && (
                <Badge className="bg-marca-suave text-marca">
                  <RefreshCw aria-hidden="true" className="size-3.5 animate-spin" />
                  Sincronizando…
                </Badge>
              )}
              {statusSincronizacao === 'erro' && (
                <Badge className="bg-fundo text-texto-suave">
                  <CloudOff aria-hidden="true" className="size-3.5" />
                  Salvo neste aparelho
                </Badge>
              )}
            </div>

            {erroSincronizacao && (
              <p role="status" className="rounded-xl bg-fundo px-3.5 py-2.5 text-sm text-texto-suave">
                {erroSincronizacao}
              </p>
            )}

            {conflitoSincronizacao && (
              <div className="flex flex-wrap gap-3">
                <Button
                  variante="primario"
                  disabled={statusSincronizacao === 'sincronizando'}
                  onClick={() => void recarregarDaNuvem()}
                >
                  Usar versão da nuvem
                </Button>
                <Button
                  variante="secundario"
                  disabled={statusSincronizacao === 'sincronizando'}
                  onClick={() => void sobrescreverNuvem()}
                >
                  Manter versão deste aparelho
                </Button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-borda pt-3 text-xs text-texto-suave">
              <span className="font-mono">
                {metas.length} metas · {registros.length} registros · {revisoes.length} revisões
              </span>
              {horarioSync && <span className="font-mono">Último envio: {horarioSync}</span>}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variante="secundario"
                disabled={statusSincronizacao === 'sincronizando'}
                onClick={() => {
                  setConfirmandoSaida(false)
                  void sincronizarAgora()
                }}
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                Sincronizar agora
              </Button>
              <Button variante="fantasma" disabled={enviando} onClick={aoClicarSair}>
                <LogOut aria-hidden="true" className="size-4" />
                Sair da conta
              </Button>
            </div>

            {confirmandoSaida && temAlteracoesPendentes && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-borda-forte bg-fundo p-3.5"
              >
                <p className="text-sm text-texto">
                  Há alterações neste aparelho que ainda não chegaram à nuvem. Sair agora vai
                  descartar essas alterações locais.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variante="primario"
                    disabled={statusSincronizacao === 'sincronizando'}
                    onClick={() => {
                      setConfirmandoSaida(false)
                      void sincronizarAgora()
                    }}
                  >
                    Tentar sincronizar
                  </Button>
                  <Button
                    variante="secundario"
                    disabled={enviando}
                    onClick={() => void executarSaida()}
                  >
                    Sair e descartar
                  </Button>
                  <Button variante="fantasma" onClick={() => setConfirmandoSaida(false)}>
                    Cancelar
                  </Button>
                </div>
              </div>
            )}

            <p className="text-xs text-texto-suave">
              Seus dados continuam salvos na nuvem. Ao sair, este aparelho volta ao modo local para
              manter sua privacidade.
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-base font-bold text-texto">Excluir conta e dados</h2>
                <p className="text-xs text-texto-suave">
                  Remove sua conta e apaga permanentemente suas metas, registros e revisões da nuvem
                  e deste aparelho.
                </p>
              </div>
              {!confirmandoExclusao && (
                <Button
                  variante="fantasma"
                  disabled={enviando}
                  onClick={() => {
                    setConfirmandoExclusao(true)
                    setErroExclusao(undefined)
                  }}
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  Excluir conta
                </Button>
              )}
            </div>

            {confirmandoExclusao && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-borda-forte bg-fundo p-3.5"
              >
                <p className="text-sm text-texto">
                  Esta ação é permanente e não pode ser desfeita. Deseja excluir sua conta e todos os
                  seus dados agora?
                </p>
                {erroExclusao && <p className="text-sm font-medium text-erro">{erroExclusao}</p>}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variante="primario"
                    disabled={enviando}
                    onClick={() => void executarExclusaoConta()}
                  >
                    {enviando ? 'Excluindo…' : 'Confirmar exclusão'}
                  </Button>
                  <Button
                    variante="fantasma"
                    disabled={enviando}
                    onClick={() => {
                      setConfirmandoExclusao(false)
                      setErroExclusao(undefined)
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-5">
            <div
              role="tablist"
              aria-label="Acesso à conta"
              className="grid grid-cols-2 rounded-full border border-borda bg-fundo p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={modo === 'entrar'}
                onClick={() => trocarModo('entrar')}
                className={
                  modo === 'entrar'
                    ? 'min-h-10 rounded-full bg-superficie px-4 text-sm font-semibold text-texto shadow-xs'
                    : 'min-h-10 rounded-full px-4 text-sm font-medium text-texto-suave hover:text-texto'
                }
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={modo === 'criar'}
                onClick={() => trocarModo('criar')}
                className={
                  modo === 'criar'
                    ? 'min-h-10 rounded-full bg-superficie px-4 text-sm font-semibold text-texto shadow-xs'
                    : 'min-h-10 rounded-full px-4 text-sm font-medium text-texto-suave hover:text-texto'
                }
              >
                Criar conta
              </button>
            </div>

            {modo !== 'recuperar' && (
              <>
                <Button
                  variante="secundario"
                  className="w-full"
                  disabled={enviando}
                  onClick={() => void aoEntrarComGoogle()}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.99-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96z"
                    />
                  </svg>
                  Continuar com Google
                </Button>

                <div className="flex items-center gap-3 text-xs text-texto-suave">
                  <span className="h-px flex-1 bg-borda" />
                  <span>ou use seu e-mail</span>
                  <span className="h-px flex-1 bg-borda" />
                </div>
              </>
            )}

            <form onSubmit={(e) => void aoEnviar(e)} className="flex flex-col gap-4" noValidate>
              {modo === 'recuperar' && (
                <p className="text-sm text-texto-suave">
                  Informe seu e-mail para receber um link de redefinição de senha.
                </p>
              )}

              <TextField
                rotulo="E-mail"
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              {modo !== 'recuperar' && (
                <TextField
                  rotulo="Senha"
                  type="password"
                  autoComplete={modo === 'criar' ? 'new-password' : 'current-password'}
                  placeholder="Mínimo de 6 caracteres"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  required
                />
              )}

              {modo === 'criar' && (
                <TextField
                  rotulo="Confirmar senha"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repita sua senha"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  required
                />
              )}

              {erro && (
                <p role="alert" className="text-sm font-medium text-erro">
                  {erro}
                </p>
              )}

              {mensagem && (
                <p
                  role="status"
                  className="rounded-xl bg-marca-suave px-3.5 py-2.5 text-sm font-medium text-marca"
                >
                  {mensagem}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={enviando}>
                <Mail aria-hidden="true" className="size-4" />
                {enviando
                  ? 'Aguarde…'
                  : modo === 'entrar'
                    ? 'Entrar com e-mail'
                    : modo === 'criar'
                      ? 'Criar conta'
                      : 'Enviar link de recuperação'}
              </Button>
            </form>

            <div className="flex justify-center">
              {modo === 'recuperar' ? (
                <button
                  type="button"
                  onClick={() => trocarModo('entrar')}
                  className="min-h-11 px-3 text-sm font-medium text-marca hover:underline"
                >
                  Voltar para entrar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => trocarModo('recuperar')}
                  className="min-h-11 px-3 text-sm font-medium text-texto-suave hover:text-texto hover:underline"
                >
                  Esqueci minha senha
                </button>
              )}
            </div>
          </Card>

          <Card className="flex items-start gap-3">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-marca" />
            <p className="text-sm leading-relaxed text-texto-suave">
              Usar conta é opcional. Se preferir, suas metas continuam salvas apenas neste aparelho;
              quando criar sua conta, o que você já registrou aqui é enviado automaticamente para a
              nuvem.
            </p>
          </Card>
        </div>
      )}

      <PainelAparenciaAcessibilidade />

      <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-borda pt-4 text-xs text-texto-suave">
        <a href="./privacidade.html" className="hover:text-texto hover:underline">
          Política de Privacidade
        </a>
        <a href="./excluir-conta.html" className="hover:text-texto hover:underline">
          Exclusão de conta e dados
        </a>
      </footer>
    </div>
  )
}
