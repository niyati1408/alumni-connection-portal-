import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { communityApi } from '../api/communityApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import PostCard from '../components/PostCard'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import EmptyState from '../components/ui/EmptyState'
import Pagination from '../components/ui/Pagination'

export default function FeedPage() {
  const { user, profile } = useAuth()
  const isAlumni = user?.role === 'ALUMNI'
  const toast = useToast()

  const [draft, setDraft] = useState('')
  const [isPosting, setIsPosting] = useState(false)
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = (pageToLoad) => {
    setIsLoading(true)
    setError(null)
    communityApi
      .listFeed({ page: pageToLoad, size: 10 })
      .then((data) => {
        setPosts(data.content || [])
        setTotalPages(Math.max(data.totalPages || 1, 1))
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  useEffect(() => load(page), [page])

  const handlePost = async (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    setIsPosting(true)
    setError(null)
    try {
      await communityApi.createPost({ content: draft.trim() })
      setDraft('')
      toast.success('Post published to the community feed!')
      setPage(0)
      load(0)
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsPosting(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="primary" size="sm">Community Network</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Community Feed
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Insights, career updates, and milestones from Gujarat Vidyapith alumni.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button as={Link} to="/community/saved" variant="outline" size="sm">
              🔖 Saved Posts
            </Button>
            <Button as={Link} to="/community/discussions" variant="outline" size="sm">
              💬 Discussions
            </Button>
          </div>
        </div>

        {/* Post Composer for Alumni */}
        {isAlumni ? (
          <Card variant="default" padding="md" className="mt-6 border-border shadow-xs">
            <div className="flex items-start gap-3">
              <Avatar name={user?.fullName} src={profile?.avatarUrl} size="md" />
              <form onSubmit={handlePost} className="flex-1">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={3}
                  maxLength={5000}
                  placeholder="Share career guidance, interview experiences, industry updates, or opportunities with the Vidyapith community..."
                  className="w-full rounded-xl border border-border/80 bg-surface-alt/40 px-3.5 py-2.5 text-xs sm:text-sm text-text placeholder:text-text-subtle/60 focus:border-primary focus-visible:outline-2 focus-visible:outline-primary"
                />
                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
                  <span className="text-[11px] text-text-subtle">
                    {draft.length}/5000
                  </span>
                  <Button
                    type="submit"
                    size="sm"
                    loading={isPosting}
                    disabled={isPosting || !draft.trim()}
                  >
                    Publish Post
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        ) : (
          <div className="mt-6 rounded-2xl bg-surface-alt/70 border border-border/80 p-4 flex items-center justify-between text-xs text-text-muted">
            <div className="flex items-center gap-2">
              <span>💡</span>
              <span>
                Students can like, save, comment on posts, and participate in{' '}
                <Link to="/community/discussions" className="font-bold text-primary hover:underline">
                  Discussions
                </Link>
                !
              </span>
            </div>
            <Button as={Link} to="/community/discussions" size="xs" variant="outline">
              Join Forum
            </Button>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-6 rounded-xl bg-error-light p-3.5 text-xs text-error border border-error/20">
            {error}
          </div>
        )}

        {/* Posts Stream */}
        <div className="mt-8 flex flex-col gap-5">
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              icon="📰"
              title="No posts in the community feed yet"
              description="Be the first to share an update, or join ongoing discussions in the forums."
              actionLabel={isAlumni ? 'Share a Post' : 'Explore Discussions'}
              onAction={() => {
                if (!isAlumni) window.location.href = '/community/discussions'
              }}
              className="mt-6"
            />
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onChange={() => load(page)} />
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(p) => {
                setPage(p)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
