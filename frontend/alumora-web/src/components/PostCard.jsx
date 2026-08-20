import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toggleLike, toggleSave, getComments, addComment, deletePost, deleteComment } from '../api.js';
import { useAuth } from '../auth.jsx';

const CATEGORY_LABELS = {
  CAREER_ADVICE: 'Career Advice',
  INTERVIEW_EXPERIENCE: 'Interview Experience',
  TECH_UPDATE: 'Tech Update',
  COMPANY_INSIGHT: 'Company Insight',
  ACHIEVEMENT: 'Achievement',
  GENERAL: 'General',
};

export default function PostCard({ post, onDeleted, onUpdated }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [saved, setSaved] = useState(post.savedByMe);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  const canModerate = user && (user.id === post.authorId || user.role === 'ADMIN');

  const handleLike = async () => {
    const res = await toggleLike(post.id);
    setLiked(res.data.liked);
    setLikeCount(res.data.likeCount);
  };

  const handleSave = async () => {
    const res = await toggleSave(post.id);
    setSaved(res.data.saved);
  };

  const loadComments = async () => {
    const res = await getComments(post.id);
    setComments(res.data);
  };

  const toggleComments = () => {
    setShowComments(v => !v);
    if (!showComments) loadComments();
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await addComment(post.id, commentText.trim());
    setCommentText('');
    loadComments();
  };

  const handleDelete = async () => {
    if (window.confirm('Delete this post?')) {
      await deletePost(post.id);
      onDeleted && onDeleted(post.id);
    }
  };

  const handleRemoveComment = async (id) => {
    await deleteComment(id);
    loadComments();
  };

  return (
    <div className="card card-hover mb-3">
      <div className="card-body">
        <div className="d-flex align-items-center mb-2">
          <span className="avatar-circle me-2">{post.authorName?.charAt(0)}</span>
          <div className="flex-grow-1">
            <Link to={`/profile/${post.authorId}`} className="fw-semibold text-decoration-none text-dark">
              {post.authorName}
            </Link>
            <span className={`badge badge-role-${post.authorRole} ms-2`}>{post.authorRole}</span>
            <div className="text-muted small">
              {new Date(post.createdAt).toLocaleString()} • {CATEGORY_LABELS[post.category] || post.category}
            </div>
          </div>
          {canModerate && (
            <div>
              {onUpdated && (
                <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => onUpdated(post)}>Edit</button>
              )}
              <button className="btn btn-sm btn-outline-danger" onClick={handleDelete}>Delete</button>
            </div>
          )}
        </div>

        <h5 className="fw-bold">{post.title}</h5>
        <p className="post-content text-secondary">{post.content}</p>

        <div className="d-flex gap-2">
          <button className={`btn btn-sm ${liked ? 'btn-primary' : 'btn-outline-primary'}`} onClick={handleLike}>
            {liked ? '👍 Liked' : '👍 Like'} <span className="badge bg-light text-dark ms-1">{likeCount}</span>
          </button>
          <button className="btn btn-sm btn-outline-secondary" onClick={toggleComments}>
            💬 Comments <span className="badge bg-light text-dark ms-1">{post.commentCount}</span>
          </button>
          <button className={`btn btn-sm ${saved ? 'btn-warning' : 'btn-outline-warning'}`} onClick={handleSave}>
            {saved ? '🔖 Saved' : '🔖 Save'}
          </button>
        </div>

        {showComments && (
          <div className="mt-3 border-top pt-3">
            {comments.length === 0 && <div className="text-muted small mb-2">No comments yet. Be the first!</div>}
            {comments.map(c => (
              <div key={c.id} className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <span className="fw-semibold">{c.authorName}</span>{' '}
                  <span className="text-muted small">{c.content}</span>
                </div>
                {(user.id === c.authorId || user.id === post.authorId || user.role === 'ADMIN') && (
                  <button className="btn btn-sm btn-link text-danger p-0" onClick={() => handleRemoveComment(c.id)}>✕</button>
                )}
              </div>
            ))}
            <form onSubmit={handleComment} className="d-flex gap-2 mt-2">
              <input
                className="form-control form-control-sm"
                placeholder="Write a comment…"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
              />
              <button className="btn btn-sm btn-alumora">Post</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
