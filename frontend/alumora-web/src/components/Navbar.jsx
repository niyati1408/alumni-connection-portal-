import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { getUnreadCount } from '../api.js';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const load = () => getUnreadCount().then(r => setUnread(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-alumora">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/feed">🎓 Alumora</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navMain">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/feed">Feed</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/directory">Directory</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/connections">Connections</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/events">Events</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/chat">Chat</NavLink></li>
            <li className="nav-item">
              <NavLink className="nav-link position-relative" to="/notifications">
                Notifications
                {unread > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {unread}
                  </span>
                )}
              </NavLink>
            </li>
            {user?.role === 'ADMIN' && (
              <li className="nav-item"><NavLink className="nav-link" to="/admin">Admin</NavLink></li>
            )}
          </ul>
          <ul className="navbar-nav">
            <li className="nav-item">
              <NavLink className="nav-link" to="/profile">
                <span className="avatar-circle me-1" style={{ width: 30, height: 30, fontSize: '.85rem' }}>
                  {user?.name?.charAt(0)}
                </span>
                {user?.name?.split(' ')[0]}
              </NavLink>
            </li>
            <li className="nav-item">
              <button className="btn btn-outline-light btn-sm mt-1" onClick={handleLogout}>Logout</button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
