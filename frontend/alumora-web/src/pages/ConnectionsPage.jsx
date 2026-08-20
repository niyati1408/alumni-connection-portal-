import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { myConnections, pendingIncoming, pendingOutgoing, acceptConnection, rejectConnection } from '../api.js';

export default function ConnectionsPage() {
  const [tab, setTab] = useState('network');
  const [network, setNetwork] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [n, i, o] = await Promise.all([myConnections(), pendingIncoming(), pendingOutgoing()]);
      setNetwork(n.data);
      setIncoming(i.data);
      setOutgoing(o.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const respond = async (id, accept) => {
    try {
      if (accept) await acceptConnection(id);
      else await rejectConnection(id);
      setMsg(accept ? 'Request accepted ✅' : 'Request rejected');
      setTimeout(() => setMsg(''), 3000);
      loadAll();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Action failed');
    }
  };

  const personCard = (c, actions) => (
    <div className="card card-hover mb-2" key={c.id}>
      <div className="card-body py-3 d-flex align-items-center">
        <span className="avatar-circle me-2">{c.name?.charAt(0)}</span>
        <div className="flex-grow-1">
          <Link to={`/profile/${c.userId}?role=${c.role === 'ALUMNI' ? 'ALUMNI' : 'STUDENT'}`}
                className="fw-semibold text-decoration-none text-dark">
            {c.name}
          </Link>
          <span className={`badge badge-role-${c.role} ms-2`}>{c.role}</span>
          <div className="text-muted small">{c.headline}</div>
          {c.message && <div className="small text-secondary fst-italic mt-1">“{c.message}”</div>}
        </div>
        {actions}
      </div>
    </div>
  );

  return (
    <div>
      <h4 className="section-title mb-3">Connections</h4>
      {msg && <div className="alert alert-success py-2">{msg}</div>}

      <ul className="nav nav-pills mb-3">
        <li className="nav-item"><button className={`nav-link ${tab === 'network' ? 'active' : ''}`} onClick={() => setTab('network')}>My Network ({network.length})</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'incoming' ? 'active' : ''}`} onClick={() => setTab('incoming')}>Requests Received ({incoming.length})</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'outgoing' ? 'active' : ''}`} onClick={() => setTab('outgoing')}>Requests Sent ({outgoing.length})</button></li>
      </ul>

      {loading && <div className="text-center"><div className="spinner-border text-primary" /></div>}

      {!loading && tab === 'network' && (
        network.length === 0
          ? <div className="alert alert-info">No connections yet. Explore the <Link to="/directory">directory</Link> and start networking!</div>
          : network.map(c => personCard(c, (
              <Link className="btn btn-sm btn-alumora text-nowrap" to="/chat">💬 Chat</Link>
            )))
      )}

      {!loading && tab === 'incoming' && (
        incoming.length === 0
          ? <div className="alert alert-info">No pending requests.</div>
          : incoming.map(c => personCard(c, (
              <div className="d-flex gap-2">
                <button className="btn btn-sm btn-success" onClick={() => respond(c.id, true)}>Accept</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => respond(c.id, false)}>Reject</button>
              </div>
            )))
      )}

      {!loading && tab === 'outgoing' && (
        outgoing.length === 0
          ? <div className="alert alert-info">No requests sent.</div>
          : outgoing.map(c => personCard(c, <span className="badge bg-warning text-dark">Pending</span>))
      )}
    </div>
  );
}
