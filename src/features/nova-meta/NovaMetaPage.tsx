import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui'
import { useHoje } from '@/hooks/useHoje'
import { useMetas } from '@/features/metas/useMetas'
import type { Meta, TipoMeta } from '@/features/metas/types'
import { CamposMeta } from './components/CamposMeta'
import { SeletorTipo } from './components/SeletorTipo'
import { CAMPOS_INICIAIS, montarMeta, validar, type CamposFormulario, type Erros } from './formulario'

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

  function aoAlterar<K extends keyof CamposFormulario>(nome: K, valor: CamposFormulario[K]) {
    setCampos((atual) => ({ ...atual, [nome]: valor }))
    if (erros[nome]) setErros(({ [nome]: _removido, ...resto }) => resto)
  }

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
          <CamposMeta tipo={tipo} campos={campos} erros={erros} hoje={hoje} aoAlterar={aoAlterar} />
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
