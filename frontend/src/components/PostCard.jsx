import { useState } from 'react'
import { communityApi } from '../api/communityApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Avatar from './ui/Avatar'
import Button from './ui/Button'
import Badge from './ui/Badge'

function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

export default function PostCard({ post, onChange }) {
  const { user } = useAuth()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [comments, setComments] = useState(null)
  const [commentDraft, setCommentDraft] = useState('')
  const [error, setError] = useState(null)
  const [isBusy, setIsBusy] = useState(false)
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const toast = useToast()

  const toggleLike = async () => {
    setIsBusy(true)
    setError(null)
    try {
      if (post.likedByMe) {
        await communityApi.unlike(post.id)
      } else {
        await communityApi.like(post.id)
      }
      onChange()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setIsBusy(false)
    }
  }

  const toggleSave = async () => {
    setIsBusy(true)
    setError(null)
    try {
      if (post.savedByMe) {
        await communityApi.unsave(post.id)
        toast.info('Post removed from saved')
      } else {
        await communityApi.save(post.id)
        toast.success('Post saved to your bookmarks')
      }
      onChange()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setIsBusy(false)
    }
  }

  const toggleComments = () => {
    const next = !commentsOpen
    setCommentsOpen(next)
    if (next && comments === null) {
      communityApi
        .listComments(post.id)
        .then((data) => setComments(data.content))
        .catch(() => setComments([]))
    }
  }

  const submitComment = async (e) => {
    e.preventDefault()
    if (!commentDraft.trim()) return
    setIsSubmittingComment(true)
    try {
      const created = await communityApi.addComment(post.id, { content: commentDraft.trim() })
      setComments((prev) => [...(prev ?? []), created])
      setCommentDraft('')
      toast.success('Comment posted')
      onChange()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const deletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return
    try {
      await communityApi.deletePost(post.id)
      toast.info('Post deleted')
      onChange()
    } catch (err) {
      setError(extractErrorMessage(err))
    }
  }

  const canDelete = user?.id === post.authorId || user?.role === 'ADMIN'

  return (
    <article className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 card-warm-shadow transition-all">
      {/* Author Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={post.authorFullName} size="md" bordered />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-text">{post.authorFullName}</span>
              <Badge variant="alumni" size="sm">
                Alumni
              </Badge>
            </div>
            <p className="text-xs text-text-subtle mt-0.5">{timeAgo(post.createdAt)}</p>
          </div>
        </div>

        {canDelete && (
          <button
            type="button"
            onClick={deletePost}
            className="text-xs text-text-subtle hover:text-error transition-colors p-1 rounded hover:bg-surface-alt"
            aria-label="Delete post"
          >
            Delete
          </button>
        )}
      </div>

      {/* Content */}
      <div className="mt-4">
        <p className="whitespace-pre-wrap leading-relaxed text-sm sm:text-base text-text">
          {post.content}
        </p>
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt="Community post attachment"
            className="mt-3.5 rounded-xl border border-border max-h-96 w-full object-cover"
          />
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs text-error bg-error-light/50 p-2 rounded-lg border border-error/20">
          {error}
        </p>
      )}

      {/* Action Bar */}
      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs font-semibold">
        <div className="flex items-center gap-2">
          {/* Like Button */}
          <button
            type="button"
            onClick={toggleLike}
            disabled={isBusy}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              post.likedByMe
                ? 'bg-primary-subtle text-primary'
                : 'text-text-muted hover:bg-surface-alt hover:text-text'
            }`}
          >
            <span>{post.likedByMe ? '❤️' : '🤍'}</span>
            <span>{post.likeCount || 0} Likes</span>
          </button>

          {/* Comment Button */}
          <button
            type="button"
            onClick={toggleComments}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-text-muted hover:bg-surface-alt hover:text-text transition-colors cursor-pointer"
          >
            <span>💬</span>
            <span>{post.commentCount || 0} Comments</span>
          </button>
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={toggleSave}
          disabled={isBusy}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
            post.savedByMe
              ? 'bg-accent-light text-accent-dark'
              : 'text-text-muted hover:bg-surface-alt hover:text-text'
          }`}
        >
          <span>{post.savedByMe ? '🔖' : '📑'}</span>
          <span>{post.savedByMe ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {/* Comments Section */}
      {commentsOpen && (
        <div className="mt-4 border-t border-border/80 pt-4 flex flex-col gap-3">
          {comments === null ? (
            <div className="py-4 text-center text-xs text-text-muted">Loading comments...</div>
          ) : comments.length === 0 ? (
            <p className="py-2 text-center text-xs text-text-muted">No comments yet. Start the conversation!</p>
          ) : (
            <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1">
              {comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-surface-alt/60">
                  <Avatar name={c.authorFullName} size="xs" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-text">{c.authorFullName}</span>
                      <span className="text-[10px] text-text-subtle">{timeAgo(c.createdAt)}</span>
                    </div>
                    <p className="text-xs text-text mt-0.5 leading-relaxed">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Comment Form */}
          <form onSubmit={submitComment} className="flex items-center gap-2 mt-1">
            <input
              type="text"
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              placeholder="Write a thoughtful comment..."
              maxLength={2000}
              className="flex-1 rounded-xl border border-border/80 bg-surface px-3.5 py-2 text-xs text-text placeholder:text-text-subtle/60 focus:border-primary focus-visible:outline-2 focus-visible:outline-primary"
            />
            <Button
              type="submit"
              size="sm"
              disabled={isSubmittingComment || !commentDraft.trim()}
              loading={isSubmittingComment}
            >
              Post
            </Button>
          </form>
        </div>
      )}
    </article>
  )
}
