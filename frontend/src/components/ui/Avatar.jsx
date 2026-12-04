const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-xl font-bold',
  '2xl': 'h-20 w-20 text-2xl font-bold',
}

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

// Generate consistent soft earthy color from name
function getColorFromName(name) {
  if (!name) return 'bg-primary-subtle text-primary border-primary/20'
  const colors = [
    'bg-amber-100 text-amber-900 border-amber-300',
    'bg-stone-200 text-stone-800 border-stone-300',
    'bg-orange-100 text-orange-900 border-orange-300',
    'bg-emerald-100 text-emerald-900 border-emerald-300',
    'bg-teal-100 text-teal-900 border-teal-300',
    'bg-rose-100 text-rose-900 border-rose-300',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export default function Avatar({
  src,
  name,
  size = 'md',
  online,
  verified = false,
  className = '',
  bordered = false,
}) {
  const sizeClass = SIZES[size] || SIZES.md
  const initials = getInitials(name)
  const colorClass = getColorFromName(name)

  return (
    <div className={`relative inline-block shrink-0 select-none ${className}`}>
      <div
        className={`flex items-center justify-center rounded-full font-semibold overflow-hidden border ${
          bordered ? 'ring-2 ring-surface border-border' : 'border-transparent'
        } ${sizeClass} ${src ? 'bg-surface' : colorClass}`}
      >
        {src ? (
          <img
            src={src}
            alt={name || 'Avatar'}
            className="h-full w-full object-cover"
            onError={(e) => {
              // Hide broken image and fall back to initials
              e.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      {online !== undefined && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ring-2 ring-surface ${
            size === 'xs' || size === 'sm' ? 'h-2 w-2' : 'h-3 w-3'
          } ${online ? 'bg-success' : 'bg-stone-400'}`}
          title={online ? 'Online' : 'Offline'}
        />
      )}

      {verified && (
        <span
          className={`absolute -top-0.5 -right-0.5 flex items-center justify-center rounded-full bg-success text-white ring-2 ring-surface ${
            size === 'xs' || size === 'sm' ? 'h-3.5 w-3.5 text-[8px]' : 'h-4 w-4 text-[10px]'
          }`}
          title="Verified Alumni"
        >
          ✓
        </span>
      )}
    </div>
  )
}
