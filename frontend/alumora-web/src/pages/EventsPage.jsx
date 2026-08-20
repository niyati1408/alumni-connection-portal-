import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { getEvents, getMyEvents, registerForEvent, cancelEventRegistration, createEvent } from '../api.js';

export default function EventsPage() {
  const { user } = useAuth();
  const canCreate = user.role === 'ALUMNI' || user.role === 'ADMIN';
  const [tab, setTab] = useState('upcoming');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'WORKSHOP', venue: '', eventDate: '', capacity: 50 });

  const load = async () => {
    setLoading(true);
    try {
      const res = tab === 'upcoming' ? await getEvents()
                : tab === 'past' ? await getPastEvents()
                : await getMyEvents();
      setEvents(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [tab]);

  const handleRegister = async (id) => {
    try {
      await registerForEvent(id);
      setMsg('Registered successfully ✅');
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Registration failed');
    }
    setTimeout(() => setMsg(''), 3500);
  };

  const handleCancel = async (id) => {
    await cancelEventRegistration(id);
    setMsg('Registration cancelled');
    load();
    setTimeout(() => setMsg(''), 3000);
  };

  const submitEvent = async (e) => {
    e.preventDefault();
    try {
      await createEvent({ ...form, eventDate: new Date(form.eventDate).toISOString(), capacity: Number(form.capacity) });
      setShowForm(false);
      setForm({ title: '', description: '', category: 'WORKSHOP', venue: '', eventDate: '', capacity: 50 });
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not create event');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="section-title mb-0">Events & Workshops</h4>
        {canCreate && (
          <button className="btn btn-alumora" onClick={() => setShowForm(v => !v)}>
            {showForm ? 'Close' : '+ Create Event'}
          </button>
        )}
      </div>

      {msg && <div className="alert alert-info py-2">{msg}</div>}

      {showForm && canCreate && (
        <form onSubmit={submitEvent} className="card shadow-sm mb-3">
          <div className="card-body">
            <h6 className="fw-bold">Create a new event</h6>
            <div className="row g-2">
              <div className="col-md-6">
                <input className="form-control" placeholder="Event title" required
                       value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="col-md-3">
                <select className="form-select" value={form.category}
                        onChange={e => setForm({ ...form, category: e.target.value })}>
                  {['WORKSHOP', 'TALK', 'NETWORKING', 'WEBINAR', 'OTHER'].map(c =>
                    <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <input type="datetime-local" className="form-control" required
                       value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })} />
              </div>
              <div className="col-md-8">
                <input className="form-control" placeholder="Venue (e.g. Seminar Hall B or Online link)"
                       value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input type="number" className="form-control" placeholder="Capacity" min="1"
                       value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} />
              </div>
              <div className="col-12">
                <textarea className="form-control" rows={3} placeholder="Description" required
                          value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="col-12">
                <button className="btn btn-alumora">Publish Event</button>
              </div>
            </div>
          </div>
        </form>
      )}

      <ul className="nav nav-pills mb-3">
        <li className="nav-item"><button className={`nav-link ${tab === 'upcoming' ? 'active' : ''}`} onClick={() => setTab('upcoming')}>Upcoming</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'past' ? 'active' : ''}`} onClick={() => setTab('past')}>Past</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>My Registrations</button></li>
      </ul>

      {loading && <div className="text-center"><div className="spinner-border text-primary" /></div>}

      <div className="row">
        {!loading && events.map(ev => (
          <div className="col-md-6 mb-3" key={ev.id}>
            <div className="card card-hover h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <span className="badge bg-primary">{ev.category}</span>
                  <span className="text-muted small">{new Date(ev.eventDate).toLocaleString()}</span>
                </div>
                <h5 className="fw-bold mt-2">{ev.title}</h5>
                <p className="text-secondary small">{ev.description}</p>
                <div className="small text-muted mb-2">
                  📍 {ev.venue || 'TBD'} • 👥 {ev.registeredCount}/{ev.capacity} registered
                </div>
                <div className="progress mb-3" style={{ height: 6 }}>
                  <div className="progress-bar" style={{ width: `${Math.min(100, (ev.registeredCount / ev.capacity) * 100)}%` }} />
                </div>
                {tab === 'mine' || ev.registeredByMe ? (
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleCancel(ev.id)}>
                    Cancel registration
                  </button>
                ) : ev.spotsLeft > 0 ? (
                  <button className="btn btn-sm btn-alumora" onClick={() => handleRegister(ev.id)}>
                    Register ({ev.spotsLeft} spots left)
                  </button>
                ) : (
                  <span className="badge bg-danger">Event full</span>
                )}
              </div>
            </div>
          </div>
        ))}
        {!loading && events.length === 0 && <div className="alert alert-info">No events here.</div>}
      </div>
    </div>
  );
}
