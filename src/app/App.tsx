import { useEffect, useRef, useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { InicioPage } from '@/features/inicio/InicioPage'
import { MetasPage } from '@/features/metas/MetasPage'
import { MetasProvider } from '@/features/metas/MetasProvider'
import { NovaMetaPage } from '@/features/nova-meta/NovaMetaPage'
import { navegar, useRota, type Rota } from './rotas'

const TITULOS: Record<Rota, string> = {
  inicio: 'Meu Ritmo',
  metas: 'Suas metas · Meu Ritmo',
  'nova-meta': 'Nova meta · Meu Ritmo',
}

export function App() {
  const rota = useRota()
  const [aviso, setAviso] = useState<string>()
  const primeiraRota = useRef(true)

  useEffect(() => {
    document.title = TITULOS[rota]
    window.scrollTo(0, 0)
    if (primeiraRota.current) {
      primeiraRota.current = false
      return
    }
    // Leva o foco para o novo conteúdo, para leitores de tela anunciarem a troca de tela.
    document.getElementById('conteudo')?.focus({ preventScroll: true })
    if (rota !== 'inicio') setAviso(undefined)
  }, [rota])

  return (
    <MetasProvider>
      <AppLayout rota={rota}>
        {rota === 'inicio' && <InicioPage aviso={aviso} />}
        {rota === 'metas' && <MetasPage />}
        {rota === 'nova-meta' && (
          <NovaMetaPage
            aoCriar={(meta) => {
              setAviso(`Meta “${meta.titulo}” criada.`)
              navegar('inicio')
            }}
          />
        )}
      </AppLayout>
    </MetasProvider>
  )
}
