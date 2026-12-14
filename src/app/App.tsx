import { useEffect, useRef, useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthProvider } from '@/features/conta/AuthProvider'
import { ContaPage } from '@/features/conta/ContaPage'
import { InicioPage } from '@/features/inicio/InicioPage'
import { MetaDetalhePage } from '@/features/metas/MetaDetalhePage'
import { MetasPage } from '@/features/metas/MetasPage'
import { MetasProvider } from '@/features/metas/MetasProvider'
import { NovaMetaPage } from '@/features/nova-meta/NovaMetaPage'
import { PreferenciasProvider } from '@/features/preferencias/PreferenciasProvider'
import { RevisaoPage } from '@/features/revisao/RevisaoPage'
import { navegar, rotaNavegacao, useRota, type RotaAtual } from './rotas'

const TITULOS: Record<RotaAtual['pagina'], string> = {
  inicio: 'Meu Ritmo',
  metas: 'Suas metas · Meu Ritmo',
  revisao: 'Revisão · Meu Ritmo',
  'nova-meta': 'Nova meta · Meu Ritmo',
  'detalhe-meta': 'Detalhes da meta · Meu Ritmo',
  conta: 'Conta · Meu Ritmo',
}

export function App() {
  const rota = useRota()
  const [aviso, setAviso] = useState<{ destino: 'inicio' | 'metas'; texto: string }>()
  const [anuncioRota, setAnuncioRota] = useState('')
  const primeiraRota = useRef(true)

  const chaveRota = rota.pagina === 'detalhe-meta' ? `detalhe:${rota.metaId}` : rota.pagina

  useEffect(() => {
    document.title = TITULOS[rota.pagina]
    window.scrollTo(0, 0)
    if (primeiraRota.current) {
      primeiraRota.current = false
      return
    }
    setAnuncioRota(TITULOS[rota.pagina])
    // Leva o foco para o novo conteúdo, para leitores de tela anunciarem a troca de tela.
    document.getElementById('conteudo')?.focus({ preventScroll: true })
    setAviso((atual) => (atual && atual.destino === rota.pagina ? atual : undefined))
  }, [chaveRota, rota.pagina])

  return (
    <PreferenciasProvider>
      <AuthProvider>
        <MetasProvider>
          <AppLayout rota={rotaNavegacao(rota)} anuncioRota={anuncioRota}>
            {rota.pagina === 'inicio' && (
              <InicioPage aviso={aviso?.destino === 'inicio' ? aviso.texto : undefined} />
            )}
            {rota.pagina === 'metas' && (
              <MetasPage aviso={aviso?.destino === 'metas' ? aviso.texto : undefined} />
            )}
            {rota.pagina === 'revisao' && <RevisaoPage />}
            {rota.pagina === 'conta' && <ContaPage />}
            {rota.pagina === 'detalhe-meta' && (
              <MetaDetalhePage
                metaId={rota.metaId}
                aoExcluir={(titulo) => {
                  setAviso({ destino: 'metas', texto: `Meta “${titulo}” excluída.` })
                  navegar('metas')
                }}
              />
            )}
            {rota.pagina === 'nova-meta' && (
              <NovaMetaPage
                aoCriar={(meta) => {
                  setAviso({ destino: 'inicio', texto: `Meta “${meta.titulo}” criada.` })
                  navegar('inicio')
                }}
              />
            )}
          </AppLayout>
        </MetasProvider>
      </AuthProvider>
    </PreferenciasProvider>
  )
}
