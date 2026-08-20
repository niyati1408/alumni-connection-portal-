import { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../api.js';

const TYPE_ICON = { CONNECTION: '🤝', POST: '💬', EVENT: '📅', MESSAGE: '✉️', SYSTEM: '🔔' };

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getNotifications();
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await markNotificationRead(id);
    setItems(items.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAll = async () => {
    await markAllNotificationsRead();
    setItems(items.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="row">
      <div className="col-lg-8 mx-auto">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="section-title mb-0">Notifications</h4>
          <button className="btn btn-sm btn-outline-secondary" onClick={markAll}>Mark all as read</button>
        </div>
        {loading && <div className="text-center"><div className="spinner-border text-primary" /></div>}
        {!loading && items.length === 0 && <div className="alert alert-info">You're all caught up! 🎉</div>}
        {items.map(n => (
          <div key={n.id} className={`card mb-2 ${n.read ? 'opacity-75' : 'border-primary'}`}>
            <div className="card-body py-2 d-flex align-items-center" style={{ cursor: 'pointer' }}
                 onClick={() => !n.read && markRead(n.id)}>
              <span className="fs-5 me-2">{TYPE_ICON[n.type] || '🔔'}</span>
              <div className="flex-grow-1">
                <div className="fw-semibold small">{n.title}</div>
                <div className="text-secondary small">{n.message}</div>
              </div>
              <div className="text-muted small text-nowrap ms-2">{new Date(n.createdAt).toLocaleString()}</div>
              {!n.read && <span className="badge bg-primary ms-2">new</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
