import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { communityApi } from '../api/communityApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import EmptyState from '../components/ui/EmptyState'

function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default function DiscussionThreadPage() {
  const { threadId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [thread, setThread] = useState(null)
  const [replies, setReplies] = useState([])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const load = () => {
    setIsLoading(true)
    Promise.allSettled([
      communityApi.getThread(threadId),
      communityApi.listReplies(threadId, { size: 50 }),
    ]).then(([threadRes, repliesRes]) => {
      if (threadRes.status === 'fulfilled') {
        setThread(threadRes.value)
      } else {
        setError(extractErrorMessage(threadRes.reason))
      }
      if (repliesRes.status === 'fulfilled') {
        setReplies(repliesRes.value.content || [])
      }
      setIsLoading(false)
    })
  }

  useEffect(load, [threadId])

  const submitReply = async (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    setIsSubmitting(true)
    setError(null)
    try {
      const reply = await communityApi.addReply(threadId, { content: draft.trim() })
      setReplies((prev) => [...prev, reply])
      setDraft('')
      toast.success('Reply submitted!')
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteThread = async () => {
    if (!window.confirm('Are you sure you want to delete this discussion thread?')) return
    try {
      await communityApi.deleteThread(threadId)
      toast.info('Discussion thread deleted')
      navigate('/community/discussions')
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="h-44 animate-pulse rounded-3xl bg-surface-alt" />
        </div>
      </div>
    )
  }

  if (!thread) {
    return (
      <div className="min-h-screen bg-bg py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-md text-center">
          <Card variant="default" padding="lg">
            <span className="text-3xl block mb-2">💬</span>
            <h1 className="text-lg font-bold text-text font-serif">Discussion Not Found</h1>
            <p className="mt-1 text-xs text-text-muted">{error || 'This discussion thread may have been removed.'}</p>
            <Button as={Link} to="/community/discussions" size="sm" className="mt-4">
              Return to Discussions
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  const canDeleteThread = user?.id === thread.createdById || user?.role === 'ADMIN'

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="mb-4">
          <Link
            to="/community/discussions"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            ← Back to Discussions
          </Link>
        </div>

        {/* Thread Topic Card */}
        <Card variant="default" padding="lg" className="border-border shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {thread.category && (
                  <Badge variant="accent" size="sm">
                    {thread.category}
                  </Badge>
                )}
                <span className="text-xs text-text-subtle">
                  Started by <span className="font-bold text-text">{thread.createdByFullName}</span> · {timeAgo(thread.createdAt)}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-text font-serif leading-snug">
                {thread.title}
              </h1>
            </div>

            {canDeleteThread && (
              <button
                type="button"
                onClick={handleDeleteThread}
                className="text-xs text-text-subtle hover:text-error transition-colors p-1 rounded"
              >
                Delete Thread
              </button>
            )}
          </div>
        </Card>

        {error && (
          <div role="alert" className="mt-4 rounded-xl bg-error-light p-3 text-xs text-error border border-error/20">
            {error}
          </div>
        )}

        {/* Replies Stream */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-text font-serif">
              Responses ({replies.length})
            </h2>
          </div>

          {replies.length === 0 ? (
            <div className="p-8 text-center text-xs text-text-muted bg-surface rounded-2xl border border-border">
              <span className="text-2xl block mb-1">💡</span>
              <p className="font-semibold text-text">No responses yet</p>
              <p className="mt-0.5 text-text-subtle">Share your thoughts or answer this topic below.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {replies.map((r) => (
                <div key={r.id} className="p-4 sm:p-5 rounded-2xl border border-border/80 bg-surface shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={r.authorFullName} size="xs" />
                      <span className="font-bold text-xs text-text">{r.authorFullName}</span>
                    </div>
                    <span className="text-[11px] text-text-subtle">{timeAgo(r.createdAt)}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-text leading-relaxed pl-8 whitespace-pre-wrap">
                    {r.content}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Reply Box */}
          <div className="mt-6 rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
              Add Your Response
            </h3>
            <form onSubmit={submitReply} className="flex flex-col gap-3">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={4}
                maxLength={3000}
                placeholder="Write a thoughtful, constructive reply..."
                className="w-full rounded-xl border border-border/80 bg-surface-alt/40 px-3.5 py-2.5 text-xs sm:text-sm text-text placeholder:text-text-subtle/60 focus:border-primary focus-visible:outline-2 focus-visible:outline-primary"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-text-subtle">{draft.length}/3000</span>
                <Button
                  type="submit"
                  size="sm"
                  loading={isSubmitting}
                  disabled={isSubmitting || !draft.trim()}
                >
                  Post Response
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
