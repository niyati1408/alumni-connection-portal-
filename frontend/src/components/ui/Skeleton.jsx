export default function Skeleton({
  variant = 'text',
  className = '',
  count = 1,
}) {
  const VARIANTS = {
    text: 'h-4 w-full rounded-md',
    title: 'h-6 w-2/3 rounded-md',
    avatar: 'h-10 w-10 rounded-full',
    card: 'h-36 w-full rounded-xl',
    button: 'h-9 w-24 rounded-lg',
  }

  const items = Array.from({ length: count })

  if (count > 1) {
    return (
      <div className="flex flex-col gap-2.5 w-full">
        {items.map((_, i) => (
          <div
            key={i}
            className={`animate-pulse bg-surface-alt ${VARIANTS[variant] || VARIANTS.text} ${className}`}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      className={`animate-pulse bg-surface-alt ${VARIANTS[variant] || VARIANTS.text} ${className}`}
    />
  )
}
