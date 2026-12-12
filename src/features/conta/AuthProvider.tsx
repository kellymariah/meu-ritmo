import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase, supabaseConfigurado } from '@/lib/supabase'
import { AuthContexto, type ResultadoAuth } from './contexto'

function traduzirErroAuth(mensagem: string): string {
  const texto = mensagem.toLowerCase()
  if (texto.includes('invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (texto.includes('email not confirmed')) {
    return 'Confirme seu e-mail pelo link enviado antes de entrar.'
  }
  if (texto.includes('user already registered')) return 'Já existe uma conta com este e-mail.'
  if (texto.includes('password should be at least')) {
    return 'A senha precisa ter pelo menos 6 caracteres.'
  }
  if (texto.includes('unable to validate email') || texto.includes('invalid format')) {
    return 'Informe um endereço de e-mail válido.'
  }
  if (texto.includes('rate limit') || texto.includes('too many requests')) {
    return 'Muitas tentativas em pouco tempo. Aguarde um instante e tente novamente.'
  }
  if (texto.includes('provider is not enabled')) {
    return 'O login com Google ainda não foi ativado neste projeto Supabase.'
  }
  return 'Não foi possível concluir agora. Verifique sua conexão e tente novamente.'
}

function urlRetorno(): string {
  return `${window.location.origin}${window.location.pathname}`
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null)
  const [carregando, setCarregando] = useState(supabaseConfigurado)

  useEffect(() => {
    if (!supabase) return
    let ativo = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!ativo) return
        setUsuario(data.session?.user ?? null)
        setCarregando(false)
      })
      .catch(() => {
        if (!ativo) return
        setCarregando(false)
      })

    const { data: inscricao } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      if (!ativo) return
      setUsuario(sessao?.user ?? null)
      setCarregando(false)
    })

    return () => {
      ativo = false
      inscricao.subscription.unsubscribe()
    }
  }, [])

  const entrarComEmail = useCallback(async (email: string, senha: string): Promise<ResultadoAuth> => {
    if (!supabase) return { erro: 'Sincronização em nuvem ainda não configurada.' }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) return { erro: traduzirErroAuth(error.message) }
    return {}
  }, [])

  const criarContaComEmail = useCallback(
    async (email: string, senha: string): Promise<ResultadoAuth> => {
      if (!supabase) return { erro: 'Sincronização em nuvem ainda não configurada.' }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: senha,
        options: { emailRedirectTo: urlRetorno() },
      })
      if (error) return { erro: traduzirErroAuth(error.message) }
      return { precisaConfirmarEmail: !data.session }
    },
    [],
  )

  const entrarComGoogle = useCallback(async (): Promise<ResultadoAuth> => {
    if (!supabase) return { erro: 'Sincronização em nuvem ainda não configurada.' }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: urlRetorno() },
    })
    if (error) return { erro: traduzirErroAuth(error.message) }
    return {}
  }, [])

  const enviarRecuperacaoSenha = useCallback(async (email: string): Promise<ResultadoAuth> => {
    if (!supabase) return { erro: 'Sincronização em nuvem ainda não configurada.' }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: urlRetorno(),
    })
    if (error) return { erro: traduzirErroAuth(error.message) }
    return {}
  }, [])

  const sair = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  const excluirConta = useCallback(async (): Promise<ResultadoAuth> => {
    if (!supabase) return { erro: 'Sincronização em nuvem ainda não configurada.' }
    const { error } = await supabase.rpc('excluir_minha_conta')
    if (error) {
      if (error.message.toLowerCase().includes('could not find the function')) {
        return {
          erro: 'A função de exclusão de conta ainda não foi habilitada no banco de dados.',
        }
      }
      return {
        erro: 'Não foi possível excluir a conta agora. Verifique sua conexão e tente novamente.',
      }
    }
    await supabase.auth.signOut({ scope: 'local' })
    setUsuario(null)
    return {}
  }, [])

  const valor = useMemo(
    () => ({
      configurado: supabaseConfigurado,
      carregando,
      usuario,
      entrarComEmail,
      criarContaComEmail,
      entrarComGoogle,
      enviarRecuperacaoSenha,
      sair,
      excluirConta,
    }),
    [
      carregando,
      usuario,
      entrarComEmail,
      criarContaComEmail,
      entrarComGoogle,
      enviarRecuperacaoSenha,
      sair,
      excluirConta,
    ],
  )

  return <AuthContexto.Provider value={valor}>{children}</AuthContexto.Provider>
}
