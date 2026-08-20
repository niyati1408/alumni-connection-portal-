import { useState } from 'react';
import { createPost, updatePost } from '../api.js';

const CATEGORIES = ['CAREER_ADVICE', 'INTERVIEW_EXPERIENCE', 'TECH_UPDATE', 'COMPANY_INSIGHT', 'ACHIEVEMENT', 'GENERAL'];

export default function PostEditor({ existing, onDone, onCancel }) {
  const [category, setCategory] = useState(existing?.category || 'GENERAL');
  const [title, setTitle] = useState(existing?.title || '');
  const [content, setContent] = useState(existing?.content || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (existing) {
        await updatePost(existing.id, { category, title, content });
      } else {
        await createPost({ category, title, content });
      }
      onDone();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save post');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card mb-3 border-0 shadow-sm">
      <div className="card-body">
        <h5 className="section-title mb-3">{existing ? 'Edit Post' : 'Share an update with the community'}</h5>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={submit}>
          <div className="row g-2 mb-2">
            <div className="col-md-4">
              <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="col-md-8">
              <input
                className="form-control"
                placeholder="Title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                maxLength={200}
              />
            </div>
          </div>
          <textarea
            className="form-control mb-2"
            rows={4}
            placeholder="Share career advice, interview experience, company insights, tech updates…"
            value={content}
            onChange={e => setContent(e.target.value)}
            required
            maxLength={5000}
          />
          <div className="d-flex gap-2">
            <button className="btn btn-alumora" disabled={saving}>
              {saving ? 'Saving…' : existing ? 'Save changes' : 'Publish'}
            </button>
            {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancel</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
