import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { communityApi } from '../api/communityApi'
import { extractErrorMessage } from '../api/client'
import PostCard from '../components/PostCard'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

export default function SavedPostsPage() {
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = () => {
    setIsLoading(true)
    communityApi
      .listSaved()
      .then((data) => setPosts(data.content || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  useEffect(load, [])

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="accent" size="sm">Personal Bookmarks</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Saved Posts
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Career advice, milestone stories, and insights you've bookmarked for later.
            </p>
          </div>

          <Button as={Link} to="/feed" variant="outline" size="sm">
            ← Back to Feed
          </Button>
        </div>

        {error && (
          <div role="alert" className="mt-6 rounded-xl bg-error-light p-3.5 text-xs text-error border border-error/20">
            {error}
          </div>
        )}

        {/* Saved List */}
        <div className="mt-8 flex flex-col gap-5">
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              icon="🔖"
              title="No saved posts yet"
              description="Click 'Save' on any community post to bookmark articles, career updates, and stories."
              actionLabel="Browse Community Feed"
              onAction={() => (window.location.href = '/feed')}
              className="mt-6"
            />
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onChange={load} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}
