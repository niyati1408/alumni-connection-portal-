import { useEffect, useState } from 'react';
import { getFeed, getSavedPosts } from '../api.js';
import { useAuth } from '../auth.jsx';
import PostCard from '../components/PostCard.jsx';
import PostEditor from '../components/PostEditor.jsx';

export default function FeedPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('feed');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = tab === 'feed' ? await getFeed(0, 50) : await getSavedPosts(user.id);
      setPosts(res.data.content || res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [tab]);

  const handleDeleted = (id) => setPosts(posts => posts.filter(p => p.id !== id));
  const handleEdited = () => { setShowEditor(false); setEditing(null); load(); };

  return (
    <div className="row">
      <div className="col-lg-8 mx-auto">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="section-title mb-0">Community Feed</h4>
          <button className="btn btn-alumora" onClick={() => { setEditing(null); setShowEditor(v => !v); }}>
            {showEditor && !editing ? 'Close' : '+ New Post'}
          </button>
        </div>

        {showEditor && !editing && (
          <PostEditor onDone={() => { setShowEditor(false); load(); }} onCancel={() => setShowEditor(false)} />
        )}
        {editing && (
          <PostEditor existing={editing} onDone={handleEdited} onCancel={() => setEditing(null)} />
        )}

        <ul className="nav nav-pills mb-3">
          <li className="nav-item">
            <button className={`nav-link ${tab === 'feed' ? 'active' : ''}`} onClick={() => setTab('feed')}>Feed</button>
          </li>
          <li className="nav-item">
            <button className={`nav-link ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>Saved</button>
          </li>
        </ul>

        {loading && <div className="text-center my-4"><div className="spinner-border text-primary" /></div>}

        {!loading && posts.length === 0 && (
          <div className="alert alert-info">No posts here yet. Be the first to share!</div>
        )}

        {posts.map(post => (
          <PostCard key={post.id} post={post}
                     onDeleted={handleDeleted}
                     onUpdated={tab === 'feed' ? setEditing : undefined} />
        ))}
      </div>
    </div>
  );
}
