import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { alumniApi } from '../api/alumniApi'
import { eventApi } from '../api/eventApi'
import { communityApi } from '../api/communityApi'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'

export default function GlobalSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'alumni' | 'events' | 'community'
  const [alumniResults, setAlumniResults] = useState([])
  const [eventResults, setEventResults] = useState([])
  const [discussionResults, setDiscussionResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        if (isOpen) onClose()
        else {
          // Open handled by parent, but if toggle needed:
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!query.trim()) {
      setAlumniResults([])
      setEventResults([])
      setDiscussionResults([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    const timeout = setTimeout(async () => {
      try {
        const [alumniData, eventData, discussionData] = await Promise.allSettled([
          alumniApi.searchDirectory({ query: query.trim(), size: 4 }),
          eventApi.list({ when: 'upcoming', size: 4 }),
          communityApi.listThreads({ size: 4 }),
        ])

        if (alumniData.status === 'fulfilled') {
          setAlumniResults(alumniData.value.content || [])
        }
        if (eventData.status === 'fulfilled') {
          const filtered = (eventData.value.content || []).filter((e) =>
            e.title.toLowerCase().includes(query.toLowerCase()) ||
            (e.description && e.description.toLowerCase().includes(query.toLowerCase()))
          )
          setEventResults(filtered)
        }
        if (discussionData.status === 'fulfilled') {
          const filtered = (discussionData.value.content || []).filter((t) =>
            t.title.toLowerCase().includes(query.toLowerCase())
          )
          setDiscussionResults(filtered)
        }
      } finally {
        setIsLoading(false)
      }
    }, 250)

    return () => clearTimeout(timeout)
  }, [query])

  if (!isOpen) return null

  const handleSelect = (url) => {
    onClose()
    navigate(url)
  }

  const hasAnyResults =
    alumniResults.length > 0 || eventResults.length > 0 || discussionResults.length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 sm:pt-20">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-primary-dark/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Search Modal Box */}
      <div className="relative w-full max-w-2xl rounded-2xl bg-surface border border-border shadow-2xl z-10 overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center border-b border-border/80 px-4 py-3 sm:px-6">
          <svg className="h-5 w-5 text-text-muted shrink-0 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search alumni, events, discussions, skills..."
            autoFocus
            className="w-full bg-transparent text-base text-text placeholder:text-text-subtle/60 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-text-muted hover:bg-surface-alt hover:text-text text-xs font-semibold px-2 py-1 border border-border-subtle"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-6">
          {isLoading && (
            <div className="flex items-center justify-center py-10 text-text-muted text-sm gap-2">
              <svg className="animate-spin h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Searching Vidyapith network...</span>
            </div>
          )}

          {!isLoading && query.trim() && !hasAnyResults && (
            <div className="text-center py-8">
              <p className="text-sm font-semibold text-text">No results found for "{query}"</p>
              <p className="mt-1 text-xs text-text-muted">
                Try searching for names, companies, skills, or departments.
              </p>
            </div>
          )}

          {!isLoading && !query.trim() && (
            <div className="py-6">
              <p className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
                Quick Navigation
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelect('/alumni')}
                  className="flex flex-col items-center p-3 rounded-xl bg-surface-alt/70 hover:bg-surface-hover transition-colors text-center cursor-pointer"
                >
                  <span className="text-xl mb-1">🎓</span>
                  <span className="text-xs font-semibold text-text">Alumni Directory</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect('/events')}
                  className="flex flex-col items-center p-3 rounded-xl bg-surface-alt/70 hover:bg-surface-hover transition-colors text-center cursor-pointer"
                >
                  <span className="text-xl mb-1">📅</span>
                  <span className="text-xs font-semibold text-text">Events &amp; Workshops</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect('/community/discussions')}
                  className="flex flex-col items-center p-3 rounded-xl bg-surface-alt/70 hover:bg-surface-hover transition-colors text-center cursor-pointer"
                >
                  <span className="text-xl mb-1">💬</span>
                  <span className="text-xs font-semibold text-text">Discussions</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect('/feed')}
                  className="flex flex-col items-center p-3 rounded-xl bg-surface-alt/70 hover:bg-surface-hover transition-colors text-center cursor-pointer"
                >
                  <span className="text-xl mb-1">📰</span>
                  <span className="text-xs font-semibold text-text">Community Feed</span>
                </button>
              </div>
            </div>
          )}

          {!isLoading && query.trim() && hasAnyResults && (
            <div className="flex flex-col gap-6">
              {/* Alumni Section */}
              {alumniResults.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Alumni ({alumniResults.length})
                    </span>
                    <Link
                      to={`/alumni?query=${encodeURIComponent(query)}`}
                      onClick={onClose}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      View all alumni →
                    </Link>
                  </div>
                  <div className="flex flex-col gap-2">
                    {alumniResults.map((alumnus) => (
                      <button
                        key={alumnus.userId}
                        type="button"
                        onClick={() => handleSelect(`/alumni/${alumnus.userId}`)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-left transition-colors cursor-pointer border border-transparent hover:border-border-subtle"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={alumnus.fullName} src={alumnus.avatarUrl} verified={alumnus.verified} size="sm" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text truncate">{alumnus.fullName}</p>
                            <p className="text-xs text-text-muted truncate">
                              {[alumnus.designation, alumnus.company].filter(Boolean).join(' at ') || alumnus.department || 'Alumnus'}
                            </p>
                          </div>
                        </div>
                        {alumnus.verified && (
                          <Badge variant="verified" size="sm">Verified</Badge>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Events Section */}
              {eventResults.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Events ({eventResults.length})
                    </span>
                    <Link
                      to="/events"
                      onClick={onClose}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      All events →
                    </Link>
                  </div>
                  <div className="flex flex-col gap-2">
                    {eventResults.map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => handleSelect(`/events/${event.id}`)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-left transition-colors cursor-pointer border border-transparent hover:border-border-subtle"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-text truncate">{event.title}</p>
                          <p className="text-xs text-text-muted">
                            {new Date(event.dateTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {event.online ? 'Online' : event.location || 'Location TBA'}
                          </p>
                        </div>
                        <Badge variant="primary" size="sm">{event.online ? 'Online' : 'Campus'}</Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Discussions Section */}
              {discussionResults.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Discussions ({discussionResults.length})
                    </span>
                    <Link
                      to="/community/discussions"
                      onClick={onClose}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      All discussions →
                    </Link>
                  </div>
                  <div className="flex flex-col gap-2">
                    {discussionResults.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSelect(`/community/discussions/${t.id}`)}
                        className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-left transition-colors cursor-pointer border border-transparent hover:border-border-subtle"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-text truncate">{t.title}</p>
                          <p className="text-xs text-text-muted">
                            By {t.createdByFullName} · {t.replyCount || 0} replies
                          </p>
                        </div>
                        {t.category && <Badge size="sm">{t.category}</Badge>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
