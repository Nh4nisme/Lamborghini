import { useId, useState } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { ChevronDown, Eye, EyeOff, Mail } from 'lucide-react'

const controlClass =
  'h-12 w-full border bg-lambo-dark-light px-4 text-sm text-white placeholder:text-[#737373] outline-none transition-colors ' +
  'hover:border-lambo-primary/50 focus:border-lambo-primary focus:ring-1 focus:ring-lambo-primary ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

function borderClass(error?: string) {
  return error ? 'border-red-500' : 'border-[#1a1a1a]'
}

interface FieldShellProps {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode
}

function FieldShell({ id, label, required, error, hint, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-medium text-[#e5e5e5]">
        {label}
        {required && <span className="text-lambo-primary"> *</span>}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-red-400">{error}</p>
      ) : (
        hint && <p className="text-[11px] text-[#a3a3a3]">{hint}</p>
      )}
    </div>
  )
}

interface BaseProps {
  label: string
  error?: string
  hint?: string
}

export function TextField({ label, error, hint, required, className = '', ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <input id={id} required={required} aria-invalid={!!error} className={`${controlClass} ${borderClass(error)} ${className}`} {...rest} />
    </FieldShell>
  )
}

export function EmailField({ label, error, hint, required, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <div className="relative">
        <input id={id} type="email" required={required} aria-invalid={!!error} className={`${controlClass} ${borderClass(error)} pr-12`} {...rest} />
        <Mail aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-lambo-primary" />
      </div>
    </FieldShell>
  )
}

export function PasswordField({ label, error, hint, required, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const Icon = visible ? Eye : EyeOff
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <div className="relative">
        <input id={id} type={visible ? 'text' : 'password'} required={required} aria-invalid={!!error} className={`${controlClass} ${borderClass(error)} pr-12`} {...rest} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-lambo-primary transition-colors hover:text-lambo-hover active:text-lambo-pressed"
        >
          <Icon className="h-[18px] w-[18px]" />
        </button>
      </div>
    </FieldShell>
  )
}

export function SelectField({ label, error, hint, required, children, ...rest }: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} required={required} error={error} hint={hint}>
      <div className="relative">
        <select id={id} required={required} aria-invalid={!!error} className={`${controlClass} ${borderClass(error)} appearance-none pr-12`} {...rest}>
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-lambo-primary" />
      </div>
    </FieldShell>
  )
}

export function Checkbox({ label, ...rest }: { label: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-xs font-medium text-[#e5e5e5]">
      <input
        type="checkbox"
        className="h-5 w-5 shrink-0 cursor-pointer appearance-none border border-[#1a1a1a] bg-lambo-dark-light transition-colors hover:border-lambo-primary checked:border-lambo-primary checked:bg-lambo-primary focus-visible:ring-2 focus-visible:ring-lambo-primary"
        {...rest}
      />
      {label}
    </label>
  )
}

export function PrimaryButton({ children, className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`h-12 w-full border border-lambo-primary bg-lambo-primary text-sm font-semibold uppercase tracking-[0.04em] text-lambo-bold-black transition-all duration-300 hover:border-lambo-hover hover:bg-lambo-hover active:border-lambo-pressed active:bg-lambo-pressed disabled:cursor-not-allowed disabled:border-lambo-disabled disabled:bg-lambo-disabled disabled:text-gray-600 disabled:opacity-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
