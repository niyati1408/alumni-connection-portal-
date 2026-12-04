const VARIANTS = {
  default: 'bg-surface-alt text-text-muted border-border',
  primary: 'bg-primary-subtle text-primary border-primary/20',
  secondary: 'bg-secondary-light text-secondary-dark border-secondary/20',
  accent: 'bg-accent-light text-accent-dark border-accent/20',
  success: 'bg-success-light text-success border-success/20',
  warning: 'bg-warning-light text-warning border-warning/20',
  error: 'bg-error-light text-error border-error/20',
  student: 'bg-amber-50 text-amber-900 border-amber-200/60',
  alumni: 'bg-stone-100 text-stone-800 border-stone-300',
  admin: 'bg-purple-50 text-purple-900 border-purple-200/60',
  verified: 'bg-emerald-50 text-emerald-800 border-emerald-300',
}

const SIZES = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
}

export default function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  icon,
  children,
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${VARIANTS[variant] || VARIANTS.default} ${SIZES[size] || SIZES.md} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            variant === 'success' || variant === 'verified'
              ? 'bg-success'
              : variant === 'warning'
              ? 'bg-warning'
              : variant === 'error'
              ? 'bg-error'
              : 'bg-primary'
          }`}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  )
}
