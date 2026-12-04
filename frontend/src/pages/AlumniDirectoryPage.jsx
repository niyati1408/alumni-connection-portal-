import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { alumniApi } from '../api/alumniApi'
import { extractErrorMessage } from '../api/client'
import AlumniCard from '../components/AlumniCard'
import Button from '../components/ui/Button'
import FormField from '../components/ui/FormField'
import SelectField from '../components/ui/SelectField'
import SearchBar from '../components/ui/SearchBar'
import Pagination from '../components/ui/Pagination'
import EmptyState from '../components/ui/EmptyState'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'

const DEPARTMENTS = [
  'Computer Science & Applications (MCA / PGDCA)',
  'Social Work (MSW / BSW)',
  'Rural Economics & Management',
  'Gandhian Studies & Peace Research',
  'Gujarati Language & Literature',
  'Hindi Literature & Linguistics',
  'History & Culture',
  'Education & Physical Education',
  'Microbiology & Environmental Science',
  'Journalism & Mass Communication',
  'Library & Information Science',
  'Biotechnology & Applied Sciences',
]

const EMPTY_FILTERS = {
  query: '',
  department: '',
  batchYear: '',
  company: '',
  skill: '',
  verifiedOnly: false,
}

export default function AlumniDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('query') || ''

  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, query: initialQuery })
  const [appliedFilters, setAppliedFilters] = useState({ ...EMPTY_FILTERS, query: initialQuery })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'list'
  const [page, setPage] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(true)
    setError(null)
    alumniApi
      .searchDirectory({
        query: appliedFilters.query || undefined,
        department: appliedFilters.department || undefined,
        batchYear: appliedFilters.batchYear ? Number(appliedFilters.batchYear) : undefined,
        company: appliedFilters.company || undefined,
        skill: appliedFilters.skill || undefined,
        verifiedOnly: appliedFilters.verifiedOnly,
        page,
        size: 12,
      })
      .then(setResult)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [appliedFilters, page])

  const applyFilters = (e) => {
    e?.preventDefault()
    setPage(0)
    setAppliedFilters(filters)
    setFiltersOpen(false)
  }

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setAppliedFilters(EMPTY_FILTERS)
    setPage(0)
    setSearchParams({})
  }

  const update = (field) => (e) =>
    setFilters((f) => ({
      ...f,
      [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }))

  const hasActiveFilters =
    appliedFilters.query ||
    appliedFilters.department ||
    appliedFilters.batchYear ||
    appliedFilters.company ||
    appliedFilters.skill ||
    appliedFilters.verifiedOnly

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Strip */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="primary" size="sm">Vidyapith Directory</Badge>
              {result && (
                <span className="text-xs text-text-muted font-semibold">
                  {result.totalElements || 0} Alumni registered
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Discover Alumni
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Connect with Gujarat Vidyapith graduates across departments, industries, and batches worldwide.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant={filtersOpen ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFiltersOpen((o) => !o)}
            >
              <span>⚙️</span>
              <span>{filtersOpen ? 'Hide Filters' : 'Filters'}</span>
              {hasActiveFilters && (
                <span className="ml-1 rounded-full bg-accent text-white px-1.5 py-0.2 text-[10px] font-bold">
                  Active
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <SearchBar
              value={filters.query}
              onChange={(val) => {
                setFilters((f) => ({ ...f, query: val }))
                setAppliedFilters((f) => ({ ...f, query: val }))
                setPage(0)
              }}
              placeholder="Search by name, organization, department, or skills..."
            />
          </div>
        </div>

        {/* Expandable Filter Panel */}
        {filtersOpen && (
          <Card variant="subtle" padding="md" className="mt-4 border-border shadow-md animate-fadeIn">
            <form onSubmit={applyFilters} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <SelectField
                label="Department"
                value={filters.department}
                onChange={update('department')}
                options={DEPARTMENTS}
                placeholder="All Departments"
              />

              <FormField
                label="Batch / Graduation Year"
                type="number"
                min="1950"
                max={new Date().getFullYear()}
                value={filters.batchYear}
                onChange={update('batchYear')}
                placeholder="e.g. 2021"
              />

              <FormField
                label="Company / Organization"
                value={filters.company}
                onChange={update('company')}
                placeholder="e.g. ISRO, TCS, NGO"
              />

              <FormField
                label="Specific Skill"
                value={filters.skill}
                onChange={update('skill')}
                placeholder="e.g. Java, Rural Policy, AI"
              />

              <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border/60">
                <label className="flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.verifiedOnly}
                    onChange={update('verifiedOnly')}
                    className="h-4 w-4 rounded border-border accent-primary"
                  />
                  <span>Show verified alumni only</span>
                </label>

                <div className="flex items-center gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
                    Reset
                  </Button>
                  <Button type="submit" size="sm">
                    Apply Filters
                  </Button>
                </div>
              </div>
            </form>
          </Card>
        )}

        {/* Error Alert */}
        {error && (
          <div role="alert" className="mt-6 rounded-xl bg-error-light p-4 text-xs font-medium text-error border border-error/20">
            {error}
          </div>
        )}

        {/* Results Grid */}
        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : result?.content?.length ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {result.content.map((alumnus) => (
                  <AlumniCard key={alumnus.userId} alumnus={alumnus} />
                ))}
              </div>

              <div className="mt-8">
                <Pagination
                  currentPage={page}
                  totalPages={Math.max(result.totalPages || 1, 1)}
                  onPageChange={(p) => {
                    setPage(p)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              </div>
            </>
          ) : (
            <EmptyState
              icon="🎓"
              title="No alumni found matching your criteria"
              description="Try adjusting your search terms or clearing specific filters to discover more alumni."
              actionLabel="Clear All Filters"
              onAction={clearFilters}
              actionVariant="outline"
              className="mt-6"
            />
          )}
        </div>
      </div>
    </div>
  )
}
