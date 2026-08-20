import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password, role);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card auth-card">
      <div className="card-body p-4">
        <h2 className="card-title mb-1">Create your account</h2>
        <p className="text-muted mb-4">Join Alumora as a student or alumnus</p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Full name</label>
            <input className="form-control" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Password (min 6 characters)</label>
            <input type="password" className="form-control" value={password}
                   onChange={e => setPassword(e.target.value)} minLength={6} required />
          </div>
          <div className="mb-3">
            <label className="form-label d-block">I am a…</label>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" id="rStudent" checked={role === 'STUDENT'}
                     onChange={() => setRole('STUDENT')} />
              <label className="form-check-label" htmlFor="rStudent">Student</label>
            </div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" id="rAlumni" checked={role === 'ALUMNI'}
                     onChange={() => setRole('ALUMNI')} />
              <label className="form-check-label" htmlFor="rAlumni">Alumni</label>
            </div>
          </div>
          <button className="btn btn-alumora w-100" disabled={loading}>
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>
        <div className="mt-3 text-center">
          <Link to="/login">Already have an account? Sign in</Link>
        </div>
      </div>
    </div>
  );
}
