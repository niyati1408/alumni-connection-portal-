import { useEffect, useState } from 'react';
import { adminStats, adminUsers, adminVerifyUser, adminPosts, adminDeletePost, adminAudit } from '../api.js';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [audit, setAudit] = useState([]);
  const [tab, setTab] = useState('stats');
  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const [s, u, p, a] = await Promise.all([adminStats(), adminUsers(), adminPosts(0, 100), adminAudit()]);
      setStats(s.data);
      setUsers(u.data);
      setPosts(p.data.content || p.data);
      setAudit(a.data);
    } catch (err) {
      setMsg('Could not load admin data: ' + (err.response?.data?.message || err.message));
    }
  };

  useEffect(() => { load(); }, []);

  const verify = async (id, current) => {
    await adminVerifyUser(id, !current);
    setMsg('User verification updated ✅');
    setTimeout(() => setMsg(''), 3000);
    load();
  };

  const removePost = async (id) => {
    if (!window.confirm('Delete this post (content moderation)?')) return;
    await adminDeletePost(id);
    setMsg('Post deleted ✅');
    setTimeout(() => setMsg(''), 3000);
    load();
  };

  const statCards = stats ? [
    { label: 'Total Users', value: stats.totalUsers, color: '#4f46e5' },
    { label: 'Students', value: stats.students, color: '#0ea5e9' },
    { label: 'Alumni', value: stats.alumni, color: '#10b981' },
    { label: 'Admins', value: stats.admins, color: '#f59e0b' },
    { label: 'Student Profiles', value: stats.studentProfiles, color: '#6366f1' },
    { label: 'Alumni Profiles', value: stats.alumniProfiles, color: '#14b8a6' },
    { label: 'Posts', value: stats.posts, color: '#f43f5e' },
    { label: 'Connections', value: stats.connections, color: '#8b5cf6' },
    { label: 'Events', value: stats.events, color: '#ec4899' },
    { label: 'Notifications', value: stats.notifications, color: '#64748b' },
  ] : [];

  return (
    <div>
      <h4 className="section-title mb-3">Admin Dashboard</h4>
      {msg && <div className="alert alert-info py-2">{msg}</div>}

      <ul className="nav nav-pills mb-3">
        <li className="nav-item"><button className={`nav-link ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>Analytics</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>Users & Verification</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>Content Moderation</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'audit' ? 'active' : ''}`} onClick={() => setTab('audit')}>Audit Log</button></li>
      </ul>

      {tab === 'stats' && (
        <div className="row">
          {statCards.map(c => (
            <div className="col-6 col-md-3 mb-3" key={c.label}>
              <div className="card stat-card" style={{ background: c.color }}>
                <div className="card-body">
                  <div className="stat-number">{c.value}</div>
                  <div>{c.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="table-responsive card">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Verified</th><th>Enabled</th><th>Action</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge badge-role-${u.role}`}>{u.role}</span></td>
                  <td>{u.verified ? '✅' : '⏳'}</td>
                  <td>{u.enabled ? '✅' : '⛔'}</td>
                  <td>
                    <button className={`btn btn-sm ${u.verified ? 'btn-outline-warning' : 'btn-success'}`}
                            onClick={() => verify(u.id, u.verified)}>
                      {u.verified ? 'Unverify' : 'Verify'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'posts' && (
        <div className="table-responsive card">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>ID</th><th>Author</th><th>Category</th><th>Title</th><th>Likes</th><th>Comments</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {posts.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.authorName} <span className="text-muted">(#{p.authorId})</span></td>
                  <td>{p.category}</td>
                  <td className="text-truncate" style={{ maxWidth: 300 }}>{p.title}</td>
                  <td>{p.likeCount}</td>
                  <td>{p.commentCount}</td>
                  <td><button className="btn btn-sm btn-outline-danger" onClick={() => removePost(p.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="table-responsive card">
          <table className="table table-sm table-striped mb-0">
            <thead className="table-light">
              <tr><th>Time</th><th>Action</th><th>Target</th><th>Detail</th><th>By Admin</th></tr>
            </thead>
            <tbody>
              {audit.map(a => (
                <tr key={a.id}>
                  <td className="text-nowrap">{new Date(a.createdAt).toLocaleString()}</td>
                  <td><span className="badge bg-dark">{a.action}</span></td>
                  <td>{a.targetType} #{a.targetId}</td>
                  <td className="small">{a.detail}</td>
                  <td>{a.performedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
