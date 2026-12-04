const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-dark active:bg-primary-dark shadow-sm border border-transparent focus-visible:outline-primary',
  secondary: 'bg-secondary text-white hover:bg-secondary-dark active:bg-secondary-dark shadow-sm border border-transparent focus-visible:outline-secondary',
  accent: 'bg-accent text-white hover:bg-accent-dark active:bg-accent-dark shadow-sm border border-transparent focus-visible:outline-accent',
  outline: 'bg-surface text-primary border border-primary/40 hover:border-primary hover:bg-primary-subtle active:bg-primary-subtle focus-visible:outline-primary',
  subtle: 'bg-surface-alt text-primary hover:bg-surface-hover active:bg-surface-hover border border-border-subtle focus-visible:outline-primary',
  ghost: 'bg-transparent text-text hover:bg-surface-alt active:bg-surface-hover border border-transparent focus-visible:outline-primary',
  danger: 'bg-error text-white hover:bg-error/90 active:bg-error/90 shadow-sm border border-transparent focus-visible:outline-error',
  'danger-outline': 'bg-transparent text-error border border-error/30 hover:bg-error-light focus-visible:outline-error',
}

const SIZES = {
  xs: 'px-2.5 py-1 text-xs rounded-md gap-1.5',
  sm: 'px-3.5 py-1.5 text-xs font-semibold rounded-md gap-1.5',
  md: 'px-4 py-2.5 text-sm font-semibold rounded-lg gap-2',
  lg: 'px-6 py-3 text-base font-semibold rounded-lg gap-2.5',
}

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  children,
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <Component
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 ease-out select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      disabled={Component === 'button' ? isDisabled : undefined}
      aria-disabled={isDisabled}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-0.5 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {!loading && icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {!loading && icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
    </Component>
  )
}
