export default function Card({
  children,
  className = '',
  hover = false,
  variant = 'default',
  padding = 'md',
  onClick,
  ...props
}) {
  const PADDINGS = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  }

  const VARIANTS = {
    default: 'bg-surface border border-border/80 card-warm-shadow',
    subtle: 'bg-surface-alt border border-border-subtle',
    flat: 'bg-surface border border-border',
    elevated: 'bg-surface border border-border shadow-md',
    accent: 'bg-gradient-to-br from-surface to-accent-light/40 border border-accent/30 shadow-sm',
    primary: 'bg-gradient-to-br from-surface to-primary-subtle/50 border border-primary/20 shadow-sm',
  }

  return (
    <div
      onClick={onClick}
      className={`rounded-xl transition-all duration-200 ${VARIANTS[variant] || VARIANTS.default} ${
        PADDINGS[padding] || PADDINGS.md
      } ${hover ? 'card-hover-effect cursor-pointer' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
