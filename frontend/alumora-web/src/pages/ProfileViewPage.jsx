import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { getAlumniProfile, getStudentProfile, sendConnectionRequest } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function ProfileViewPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const role = (params.get('role') || '').toUpperCase();
  const { user } = useAuth();
  const [p, setP] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const fetchProfile = role === 'ALUMNI' ? getAlumniProfile : getStudentProfile;
    fetchProfile(id)
      .then(res => setP(res.data))
      .catch(() => setNotFound(true));
  }, [id, role]);

  const connect = async () => {
    try {
      await sendConnectionRequest({ toUserId: Number(id), message: 'Hi! I would love to connect and learn from you.' });
      setMsg('Connection request sent ✅');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Could not send request');
    }
  };

  if (notFound) return <div className="alert alert-warning">Profile not found. <Link to="/directory">Back to directory</Link></div>;
  if (!p) return <div className="text-center"><div className="spinner-border text-primary" /></div>;

  const isAlumni = role === 'ALUMNI';
  const headline = isAlumni
    ? `${p.designation || 'Alumnus'}${p.organization ? ' at ' + p.organization : ''}`
    : `${p.department || 'Student'}${p.batch ? ' • Batch ' + p.batch : ''}`;

  return (
    <div className="row">
      <div className="col-lg-8 mx-auto">
        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <div className="d-flex align-items-center mb-3">
              <span className="avatar-circle me-3" style={{ width: 64, height: 64, fontSize: '1.6rem' }}>
                {p.name?.charAt(0)}
              </span>
              <div className="flex-grow-1">
                <h4 className="mb-0">{p.name}</h4>
                <div className="text-muted">{headline}</div>
                <span className={`badge badge-role-${isAlumni ? 'ALUMNI' : 'STUDENT'}`}>{role}</span>
              </div>
              {user.id !== p.id && (
                <button className="btn btn-alumora" onClick={connect}>+ Connect</button>
              )}
            </div>
            {msg && <div className="alert alert-success py-2">{msg}</div>}

            <div className="row g-3">
              <div className="col-md-6"><strong>Department:</strong> {p.department || '—'}</div>
              <div className="col-md-6"><strong>Batch:</strong> {p.batch || '—'}</div>
              {isAlumni && (
                <>
                  <div className="col-md-6"><strong>Company:</strong> {p.organization || '—'}</div>
                  <div className="col-md-6"><strong>Designation:</strong> {p.designation || '—'}</div>
                  <div className="col-md-6"><strong>Experience:</strong> {p.experienceYears != null ? p.experienceYears + ' yrs' : '—'}</div>
                  <div className="col-md-6">
                    <strong>Support:</strong>{' '}
                    {p.referralAvailable && <span className="badge bg-success me-1">Referrals</span>}
                    {p.mentoringAvailable && <span className="badge bg-info text-dark">Mentoring</span>}
                    {!p.referralAvailable && !p.mentoringAvailable && '—'}
                  </div>
                  {p.linkedinUrl && (
                    <div className="col-12">
                      <strong>LinkedIn:</strong> <a href={p.linkedinUrl} target="_blank" rel="noreferrer">{p.linkedinUrl}</a>
                    </div>
                  )}
                </>
              )}
              {!isAlumni && p.resumeUrl && (
                <div className="col-12">
                  <strong>Resume:</strong>{' '}
                  <a href={`http://localhost:8082${p.resumeUrl}`} target="_blank" rel="noreferrer">Download PDF</a>
                </div>
              )}
              <div className="col-12">
                <strong>Skills:</strong>{' '}
                {(p.skills || '').split(',').map(s => s.trim()).filter(Boolean).map(s =>
                  <span key={s} className="badge bg-light text-dark border me-1">{s}</span>
                ) || '—'}
              </div>
              {isAlumni && p.careerJourney && (
                <div className="col-12"><strong>Career journey:</strong><p className="text-secondary mb-0">{p.careerJourney}</p></div>
              )}
              {isAlumni && p.achievements && (
                <div className="col-12"><strong>Achievements:</strong><p className="text-secondary mb-0">{p.achievements}</p></div>
              )}
              {isAlumni && p.companyInsights && (
                <div className="col-12"><strong>Company insights:</strong><p className="text-secondary mb-0">{p.companyInsights}</p></div>
              )}
              {!isAlumni && p.bio && (
                <div className="col-12"><strong>Bio:</strong><p className="text-secondary mb-0">{p.bio}</p></div>
              )}
              {!isAlumni && p.careerInterests && (
                <div className="col-12"><strong>Career interests:</strong> {p.careerInterests}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
