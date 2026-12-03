import { Link } from 'react-router-dom'
import { type ReactNode } from 'react'

// Màu, viền, hover theo variant (không chứa kích thước).
const variantClasses = {
  primary:
    'inline-flex items-center gap-3 bg-lambo-primary text-black transition-colors hover:bg-lambo-hover focus:outline-none focus:ring-1 focus:ring-lambo-hover',
  outline:
    'inline-flex items-center gap-3 self-start border border-lambo-primary bg-transparent text-lambo-primary transition-colors hover:bg-lambo-primary hover:text-lambo-bold-black focus:outline-none focus:ring-1 focus:ring-lambo-primary',
  secondary:
    'inline-flex items-center gap-3 border border-lambo-primary bg-transparent text-lambo-primary transition-colors hover:bg-lambo-primary hover:text-black focus:outline-none focus:ring-1 focus:ring-lambo-primary',
  light:
    'inline-flex shrink-0 items-center gap-3 bg-lambo-secondary font-barlow text-lambo-bold-black transition-colors hover:bg-lambo-hover active:bg-lambo-pressed focus:outline-none focus:ring-1 focus:ring-lambo-hover',
}

type ButtonVariant = keyof typeof variantClasses

// Kích thước mặc định riêng của từng variant (giữ nguyên giao diện cũ của hero/CTA...).
const defaultSizeClasses: Record<ButtonVariant, string> = {
  primary: 'h-12 px-8 text-sm font-semibold uppercase tracking-[0.04em]',
  outline: 'h-10 px-5 text-sm font-semibold uppercase tracking-[0.04em]',
  secondary: 'h-10 px-5 text-sm font-semibold uppercase tracking-[0.04em]',
  light: 'h-10 px-5 text-xs font-bold uppercase tracking-[0.18em]',
}

// Kích thước dùng chung cho mọi variant: các nút đứng cạnh nhau sẽ cao, rộng và cỡ chữ như nhau.
const sizeClasses = {
  sm: 'h-10 justify-center px-4 text-[11px] font-bold uppercase tracking-[0.16em]',
  md: 'h-11 justify-center px-6 text-xs font-bold uppercase tracking-[0.16em]',
  icon: 'h-10 w-10 justify-center px-0 text-sm font-semibold',
}

type ButtonSize = 'default' | keyof typeof sizeClasses

interface BaseButtonProps {
  children: ReactNode
  className?: string
  disabled?: boolean
  'aria-label'?: string
}

type ButtonAs = 'button' | 'a' | 'link'

interface ButtonProps extends BaseButtonProps {
  as?: ButtonAs
  to?: string
  href?: string
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
  type?: 'button' | 'submit' | 'reset'
  variant?: ButtonVariant
  /** 'default' = kích thước riêng của variant; sm/md/icon = kích thước đồng bộ mọi variant */
  size?: ButtonSize
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
}

/**
 * Button component - unified button with multiple variants
 * Supports rendering as button, anchor, or Link (react-router)
 */
export function Button({
  children,
  className = '',
  disabled = false,
  as = 'button',
  to,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'default',
  icon,
  iconPosition = 'right',
  'aria-label': ariaLabel,
  ...props
}: ButtonProps) {
  const sizeClass = size === 'default' ? defaultSizeClasses[variant] : sizeClasses[size]
  const combinedClass = `${variantClasses[variant]} ${sizeClass} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`

  const iconElement = icon ? (
    <span className="flex-shrink-0" aria-hidden="true">{icon}</span>
  ) : null

  const content = (
    <>
      {iconPosition === 'left' && iconElement}
      <span>{children}</span>
      {iconPosition === 'right' && iconElement}
    </>
  )

  const handleClick = (e: React.MouseEvent) => {
    if (disabled) {
      e.preventDefault()
      return
    }
    onClick?.(e as React.MouseEvent<HTMLButtonElement>)
  }

  if (as === 'link' && to) {
    return (
      <Link
        to={to}
        onClick={handleClick}
        className={combinedClass}
        aria-label={ariaLabel}
        aria-disabled={disabled}
        {...props}
      >
        {content}
      </Link>
    )
  }

  if (as === 'a' && href) {
    return (
      <a
        href={href}
        onClick={handleClick}
        className={combinedClass}
        aria-label={ariaLabel}
        aria-disabled={disabled}
        {...props}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      type={type}
      onClick={handleClick}
      className={combinedClass}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-disabled={disabled}
      {...props}
    >
      {content}
    </button>
  )
}

/**
 * PrimaryButton - convenience component for primary variant
 */
export function PrimaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="primary" {...props} />
}

/**
 * OutlineButton - convenience component for outline variant
 */
export function OutlineButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="outline" {...props} />
}

/**
 * SecondaryButton - convenience component for secondary variant
 */
export function SecondaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="secondary" {...props} />
}
