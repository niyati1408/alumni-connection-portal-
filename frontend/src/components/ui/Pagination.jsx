import Button from './Button'

export default function Pagination({
  currentPage = 0,
  totalPages = 1,
  onPageChange,
  className = '',
}) {
  if (totalPages <= 1) return null

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-between border-t border-border/80 pt-4 px-1 ${className}`}
    >
      <div className="text-xs sm:text-sm text-text-muted">
        Page <span className="font-semibold text-text">{currentPage + 1}</span> of{' '}
        <span className="font-semibold text-text">{totalPages}</span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === 0}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          ← Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage + 1 >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          Next →
        </Button>
      </div>
    </nav>
  )
}
