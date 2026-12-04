import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { communityApi } from '../api/communityApi'
import { extractErrorMessage } from '../api/client'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import FormField from '../components/ui/FormField'
import SelectField from '../components/ui/SelectField'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'
import Tabs from '../components/ui/Tabs'

const CATEGORIES = [
  'All',
  'Career & Guidance',
  'Mentorship',
  'Internships & Jobs',
  'Campus Life & Heritage',
  'Introductions',
  'General',
]

function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default function DiscussionsPage() {
  const [threads, setThreads] = useState([])
  const [activeCategory, setActiveCategory] = useState('All')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalError, setModalError] = useState(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Career & Guidance')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const toast = useToast()

  const load = () => {
    setIsLoading(true)
    setError(null)
    const categoryParam = activeCategory === 'All' ? undefined : activeCategory
    communityApi
      .listThreads({ category: categoryParam, size: 30 })
      .then((data) => {
        setThreads(data.content || [])
        setError(null)
      })
      .catch((err) => {
        setError(extractErrorMessage(err))
        setThreads([])
      })
      .finally(() => setIsLoading(false))
  }

  useEffect(load, [activeCategory])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setIsSubmitting(true)
    setModalError(null)
    try {
      await communityApi.createThread({
        title: title.trim(),
        category: category.trim() || null,
      })
      setTitle('')
      setShowModal(false)
      toast.success('Discussion thread opened!')
      load()
    } catch (err) {
      const msg = extractErrorMessage(err)
      setModalError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const categoryTabs = CATEGORIES.map((c) => ({ id: c, label: c }))

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="primary" size="sm">Vidyapith Forums</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Community Discussions
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Ask questions, share advice, discuss careers, and connect across batches.
            </p>
          </div>

          <Button size="sm" onClick={() => { setModalError(null); setShowModal(true) }}>
            + Start Discussion
          </Button>
        </div>

        {/* Categories Bar */}
        <div className="mt-6 flex justify-start overflow-x-auto pb-2">
          <Tabs
            tabs={categoryTabs}
            activeTab={activeCategory}
            onChange={setActiveCategory}
            variant="pills"
          />
        </div>

        {/* Discussions Stream: Distinct Loading, Error, Empty, and Success states */}
        <div className="mt-6">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-error/30 bg-surface p-6 sm:p-8 card-warm-shadow text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error-light text-xl text-error mb-3">
                ⚠️
              </div>
              <h2 className="text-base sm:text-lg font-bold text-text font-serif">
                Community Discussions Unavailable
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-text-muted max-w-md mx-auto">
                {error}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <Button size="sm" variant="outline" onClick={load}>
                  ↻ Try Again
                </Button>
              </div>
            </div>
          ) : threads.length === 0 ? (
            <EmptyState
              icon="💬"
              title={`No discussions in "${activeCategory}" yet`}
              description="Be the first to ask a question or initiate a topic for students and alumni."
              actionLabel="Start a Discussion"
              onAction={() => setShowModal(true)}
              className="mt-6"
            />
          ) : (
            <div className="flex flex-col gap-3.5">
              {threads.map((t) => (
                <Link
                  key={t.id}
                  to={`/community/discussions/${t.id}`}
                  className="p-5 rounded-2xl border border-border/80 bg-surface card-warm-shadow card-hover-effect block transition-all group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        {t.category && (
                          <Badge variant="accent" size="sm">
                            {t.category}
                          </Badge>
                        )}
                        <span className="text-xs text-text-subtle">
                          by <span className="font-semibold text-text">{t.createdByFullName}</span> · {timeAgo(t.createdAt)}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-text group-hover:text-primary transition-colors font-serif leading-snug">
                        {t.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-xl bg-surface-alt px-3 py-1.5 text-xs font-semibold text-text-muted shrink-0">
                      <span>💬</span>
                      <span>{t.replyCount || 0} replies</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Start Discussion Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setModalError(null)
          }}
          title="Start a Community Discussion"
          description="Ask a question or share a topic with students and alumni."
        >
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            {modalError && (
              <div role="alert" className="rounded-xl bg-error-light p-3.5 text-xs text-error border border-error/20">
                {modalError}
              </div>
            )}
            <FormField
              label="Discussion Title / Question"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Tips for transitioning from Computer Science to Data Engineering?"
              required
              maxLength={250}
            />

            <SelectField
              label="Topic Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={CATEGORIES.filter((c) => c !== 'All')}
            />

            <div className="flex justify-end gap-2 pt-3 border-t border-border/80">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                loading={isSubmitting}
                disabled={isSubmitting || !title.trim()}
              >
                Create Thread
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
