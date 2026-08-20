import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fill = (em, pw) => { setEmail(em); setPassword(pw); };

  return (
    <div className="card auth-card">
      <div className="card-body p-4">
        <h2 className="card-title mb-1">🎓 Alumora</h2>
        <p className="text-muted mb-4">Smart Alumni Networking Platform</p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={email}
                   onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input type="password" className="form-control" value={password}
                   onChange={e => setPassword(e.target.value)} required />
          </div>
          <button className="btn btn-alumora w-100" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="mt-3 text-center">
          <Link to="/register">New here? Create an account</Link>
        </div>
        <hr />
        <div className="small text-muted">
          <strong>Demo accounts:</strong><br />
          <button className="btn btn-sm btn-outline-primary me-1 mt-1" onClick={() => fill('aarav@alumora.com', 'Student@123')}>Student</button>
          <button className="btn btn-sm btn-outline-success me-1 mt-1" onClick={() => fill('rahul@alumora.com', 'Alumni@123')}>Alumni</button>
          <button className="btn btn-sm btn-outline-warning mt-1" onClick={() => fill('admin@alumora.com', 'Admin@123')}>Admin</button>
        </div>
      </div>
    </div>
  );
}
