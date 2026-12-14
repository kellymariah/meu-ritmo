import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  CHAVE_PREFERENCIAS,
  ContextoPreferencias,
  PREFERENCIAS_PADRAO,
  type Preferencias,
  type TamanhoTexto,
  type Tema,
} from './contexto'

const TEMAS_VALIDOS = new Set<Tema>(['sistema', 'claro', 'escuro'])
const TAMANHOS_VALIDOS = new Set<TamanhoTexto>(['padrao', 'grande', 'extra'])

function lerPreferencias(): Preferencias {
  try {
    const bruto = localStorage.getItem(CHAVE_PREFERENCIAS)
    if (!bruto) return PREFERENCIAS_PADRAO
    const salvo = JSON.parse(bruto) as Partial<Preferencias>
    return {
      tema: salvo.tema && TEMAS_VALIDOS.has(salvo.tema) ? salvo.tema : 'sistema',
      tamanhoTexto:
        salvo.tamanhoTexto && TAMANHOS_VALIDOS.has(salvo.tamanhoTexto)
          ? salvo.tamanhoTexto
          : 'padrao',
      altoContraste: Boolean(salvo.altoContraste),
      reduzirAnimacoes: Boolean(salvo.reduzirAnimacoes),
    }
  } catch {
    return PREFERENCIAS_PADRAO
  }
}

function salvarPreferencias(preferencias: Preferencias) {
  try {
    localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferencias))
  } catch {
    // Ignora falhas em navegação privada ou webviews sem armazenamento.
  }
}

function sistemaPrefereEscuro(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function aplicarNoDocumento(preferencias: Preferencias, temaEfetivo: 'claro' | 'escuro') {
  const raiz = document.documentElement
  raiz.dataset.tema = temaEfetivo
  raiz.dataset.texto = preferencias.tamanhoTexto
  raiz.dataset.contraste = preferencias.altoContraste ? 'alto' : 'padrao'
  raiz.dataset.movimento = preferencias.reduzirAnimacoes ? 'reduzido' : 'padrao'
  raiz.style.colorScheme = temaEfetivo === 'escuro' ? 'dark' : 'light'

  const metaCor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (metaCor) {
    metaCor.content = temaEfetivo === 'escuro' ? '#121817' : '#1E5E55'
  }
}

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<Preferencias>(lerPreferencias)
  const [sistemaEscuro, setSistemaEscuro] = useState<boolean>(sistemaPrefereEscuro)

  const temaEfetivo: 'claro' | 'escuro' =
    preferencias.tema === 'sistema'
      ? sistemaEscuro
        ? 'escuro'
        : 'claro'
      : preferencias.tema

  useEffect(() => {
    aplicarNoDocumento(preferencias, temaEfetivo)
  }, [preferencias, temaEfetivo])

  useEffect(() => {
    if (!window.matchMedia) return
    const consulta = window.matchMedia('(prefers-color-scheme: dark)')
    const aoMudar = (e: MediaQueryListEvent) => setSistemaEscuro(e.matches)
    consulta.addEventListener('change', aoMudar)
    return () => consulta.removeEventListener('change', aoMudar)
  }, [])

  useEffect(() => {
    const aoArmazenar = (e: StorageEvent) => {
      if (e.key === CHAVE_PREFERENCIAS) {
        setPreferencias(lerPreferencias())
      }
    }
    window.addEventListener('storage', aoArmazenar)
    return () => window.removeEventListener('storage', aoArmazenar)
  }, [])

  const atualizar = useCallback((parcial: Partial<Preferencias>) => {
    setPreferencias((atual) => {
      const proximo = { ...atual, ...parcial }
      salvarPreferencias(proximo)
      return proximo
    })
  }, [])

  const definirTema = useCallback((tema: Tema) => atualizar({ tema }), [atualizar])

  const alternarTemaRapido = useCallback(() => {
    atualizar({ tema: temaEfetivo === 'escuro' ? 'claro' : 'escuro' })
  }, [atualizar, temaEfetivo])

  const definirTamanhoTexto = useCallback(
    (tamanhoTexto: TamanhoTexto) => atualizar({ tamanhoTexto }),
    [atualizar],
  )

  const definirAltoContraste = useCallback(
    (altoContraste: boolean) => atualizar({ altoContraste }),
    [atualizar],
  )

  const definirReduzirAnimacoes = useCallback(
    (reduzirAnimacoes: boolean) => atualizar({ reduzirAnimacoes }),
    [atualizar],
  )

  return (
    <ContextoPreferencias.Provider
      value={{
        ...preferencias,
        temaEfetivo,
        definirTema,
        alternarTemaRapido,
        definirTamanhoTexto,
        definirAltoContraste,
        definirReduzirAnimacoes,
      }}
    >
      {children}
    </ContextoPreferencias.Provider>
  )
}
