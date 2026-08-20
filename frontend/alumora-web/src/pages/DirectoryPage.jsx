import { useState } from 'react';
import { Link } from 'react-router-dom';
import { searchAlumni, searchStudents, sendConnectionRequest } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function DirectoryPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('alumni');
  const [filters, setFilters] = useState({ name: '', department: '', batch: '', company: '', skill: '' });
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => { if (v.trim()) params[k] = v.trim(); });
      const res = tab === 'alumni' ? await searchAlumni(params) : await searchStudents(params);
      setResults(res.data);
    } finally {
      setLoading(false);
    }
  };

  const connect = async (toUserId) => {
    const msg = window.prompt('Add a personal message with your connection request (optional):', 'Hi! I would love to connect and learn from you.');
    if (msg === null) return;
    try {
      await sendConnectionRequest({ toUserId, message: msg || 'Hi! I would love to connect.' });
      setMessage(`Connection request sent to user #${toUserId} ✅`);
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not send request');
      setTimeout(() => setMessage(''), 4000);
    }
  };

  const input = (key, placeholder, col = 'col-md-3') => (
    <div className={col}>
      <input className="form-control" placeholder={placeholder}
             value={filters[key]} onChange={e => setFilters({ ...filters, [key]: e.target.value })} />
    </div>
  );

  return (
    <div>
      <h4 className="section-title mb-3">Alumni & Student Directory</h4>

      <ul className="nav nav-pills mb-3">
        <li className="nav-item">
          <button className={`nav-link ${tab === 'alumni' ? 'active' : ''}`} onClick={() => { setTab('alumni'); setResults([]); setSearched(false); }}>
            Alumni
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === 'students' ? 'active' : ''}`} onClick={() => { setTab('students'); setResults([]); setSearched(false); }}>
            Students
          </button>
        </li>
      </ul>

      <form onSubmit={search} className="card p-3 mb-3 shadow-sm">
        <div className="row g-2">
          {input('name', 'Name', 'col-md-3')}
          {input('department', 'Department', 'col-md-2')}
          {input('batch', 'Batch year', 'col-md-2')}
          {tab === 'alumni' && input('company', 'Company', 'col-md-2')}
          {input('skill', 'Skill', 'col-md-2')}
          <div className="col-md-1">
            <button className="btn btn-alumora w-100">Search</button>
          </div>
        </div>
      </form>

      {message && <div className="alert alert-success py-2">{message}</div>}
      {loading && <div className="text-center my-4"><div className="spinner-border text-primary" /></div>}
      {searched && !loading && results.length === 0 && (
        <div className="alert alert-info">No {tab} found for these filters.</div>
      )}

      <div className="row">
        {results.map(p => {
          const isAlumni = tab === 'alumni';
          const headline = isAlumni
            ? `${p.designation || 'Alumnus'}${p.organization ? ' at ' + p.organization : ''}`
            : `${p.department || 'Student'}${p.batch ? ' • Batch ' + p.batch : ''}`;
          const tags = (p.skills || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 5);
          return (
            <div className="col-md-6 mb-3" key={p.id}>
              <div className="card card-hover h-100">
                <div className="card-body">
                  <div className="d-flex align-items-center mb-2">
                    <span className="avatar-circle me-2">{p.name?.charAt(0)}</span>
                    <div className="flex-grow-1">
                      <div className="fw-semibold">{p.name}</div>
                      <div className="text-muted small">{headline}</div>
                    </div>
                    <span className={`badge badge-role-${isAlumni ? 'ALUMNI' : 'STUDENT'}`}>
                      {isAlumni ? 'ALUMNI' : 'STUDENT'}
                    </span>
                  </div>
                  {isAlumni && p.experienceYears != null && (
                    <div className="small text-muted">Experience: {p.experienceYears} yrs
                      {p.referralAvailable && <span className="badge bg-success ms-2">Referrals open</span>}
                      {p.mentoringAvailable && <span className="badge bg-info text-dark ms-1">Mentoring</span>}
                    </div>
                  )}
                  {tags.length > 0 && (
                    <div className="mt-2">
                      {tags.map(t => <span key={t} className="badge bg-light text-dark border me-1">{t}</span>)}
                    </div>
                  )}
                  <div className="d-flex gap-2 mt-3">
                    <Link className="btn btn-sm btn-outline-primary" to={`/profile/${p.id}?role=${isAlumni ? 'ALUMNI' : 'STUDENT'}`}>
                      View Profile
                    </Link>
                    {user.id !== p.id && (
                      <button className="btn btn-sm btn-alumora" onClick={() => connect(p.id)}>Connect</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
