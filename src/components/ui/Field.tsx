import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const CLASSE_CONTROLE =
  'block min-h-11 w-full rounded-xl border border-borda-forte bg-superficie px-3.5 py-2.5 text-base text-texto placeholder:text-texto-suave aria-invalid:border-erro'

interface CampoBaseProps {
  rotulo: string
  dica?: string
  erro?: string
  className?: string
}

function Campo({
  rotulo,
  dica,
  erro,
  className,
  children,
}: CampoBaseProps & { children: (ids: { id: string; descricao?: string }) => ReactNode }) {
  const id = useId()
  const idDica = dica ? `${id}-dica` : undefined
  const idErro = erro ? `${id}-erro` : undefined
  const descricao = [idDica, idErro].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-texto">
        {rotulo}
      </label>
      {children({ id, descricao })}
      {dica && (
        <p id={idDica} className="font-mono text-xs text-texto-suave">
          {dica}
        </p>
      )}
      {erro && (
        <p id={idErro} className="text-sm font-medium text-erro">
          {erro}
        </p>
      )}
    </div>
  )
}

export type TextFieldProps = CampoBaseProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>

export function TextField({ rotulo, dica, erro, className, ...props }: TextFieldProps) {
  return (
    <Campo rotulo={rotulo} dica={dica} erro={erro} className={className}>
      {({ id, descricao }) => (
        <input
          id={id}
          aria-describedby={descricao}
          aria-invalid={erro ? true : undefined}
          className={CLASSE_CONTROLE}
          {...props}
        />
      )}
    </Campo>
  )
}

export type SelectFieldProps = CampoBaseProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> & {
    opcoes: Array<{ valor: string; rotulo: string }>
  }

export function SelectField({ rotulo, dica, erro, className, opcoes, ...props }: SelectFieldProps) {
  return (
    <Campo rotulo={rotulo} dica={dica} erro={erro} className={className}>
      {({ id, descricao }) => (
        <select
          id={id}
          aria-describedby={descricao}
          aria-invalid={erro ? true : undefined}
          className={CLASSE_CONTROLE}
          {...props}
        >
          {opcoes.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
        </select>
      )}
    </Campo>
  )
}
