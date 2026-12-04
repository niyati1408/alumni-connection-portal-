export default function StatsCard({
  icon,
  label,
  value,
  subtext,
  change,
  changeType = 'positive', // 'positive' | 'neutral' | 'negative'
  variant = 'default',
  onClick,
}) {
  const VARIANTS = {
    default: 'bg-surface border-border/80',
    primary: 'bg-gradient-to-br from-surface to-primary-subtle/40 border-primary/20',
    accent: 'bg-gradient-to-br from-surface to-accent-light/40 border-accent/20',
    secondary: 'bg-gradient-to-br from-surface to-secondary-light/40 border-secondary/20',
  }

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border p-5 card-warm-shadow transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md' : ''
      } ${VARIANTS[variant] || VARIANTS.default}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">{label}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-text font-serif">
            {value !== undefined && value !== null ? value : '—'}
          </p>
          {subtext && <p className="mt-1 text-xs text-text-subtle">{subtext}</p>}
        </div>
        {icon && (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-alt text-xl text-primary shadow-xs">
            {icon}
          </div>
        )}
      </div>

      {change && (
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
          <span
            className={
              changeType === 'positive'
                ? 'text-success'
                : changeType === 'negative'
                ? 'text-error'
                : 'text-text-muted'
            }
          >
            {change}
          </span>
        </div>
      )}
    </div>
  )
}
