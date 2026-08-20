import { useEffect, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { getMyStudentProfile, updateStudentProfile, uploadResume,
         getMyAlumniProfile, updateAlumniProfile } from '../api.js';

export default function ProfilePage() {
  const { user } = useAuth();
  const isAlumni = user.role === 'ALUMNI';

  const [form, setForm] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    (isAlumni ? getMyAlumniProfile() : getMyStudentProfile())
      .then(res => setForm({ ...res.data }))
      .catch(() => setForm({ name: user.name, email: user.email }))
      .finally(() => setLoaded(true));
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg(''); setErr('');
    try {
      if (isAlumni) await updateAlumniProfile(form);
      else await updateStudentProfile(form);
      setMsg('Profile saved ✅');
    } catch (err2) {
      setErr(err2.response?.data?.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMsg(''); setErr('');
    try {
      const res = await uploadResume(file);
      setForm({ ...form, resumeUrl: res.data.resumeUrl });
      setMsg('Resume uploaded ✅');
    } catch (err2) {
      setErr(err2.response?.data?.message || 'Resume upload failed (PDF only)');
    }
  };

  if (!loaded) return <div className="text-center"><div className="spinner-border text-primary" /></div>;

  return (
    <div className="row">
      <div className="col-lg-8 mx-auto">
        <h4 className="section-title mb-3">My Profile</h4>
        {msg && <div className="alert alert-success py-2">{msg}</div>}
        {err && <div className="alert alert-danger py-2">{err}</div>}

        <form onSubmit={save} className="card shadow-sm mb-3">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Full name</label>
                <input className="form-control" value={form.name || ''} onChange={set('name')} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={form.email || ''} onChange={set('email')} required />
              </div>
              <div className="col-md-4">
                <label className="form-label">Department</label>
                <input className="form-control" value={form.department || ''} onChange={set('department')} placeholder="e.g. Computer Science" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Batch (graduation year)</label>
                <input type="number" className="form-control" value={form.batch || ''} onChange={set('batch')} placeholder="e.g. 2026" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Skills (comma separated)</label>
                <input className="form-control" value={form.skills || ''} onChange={set('skills')} placeholder="Java, Spring Boot" />
              </div>

              {isAlumni && (
                <>
                  <div className="col-md-4">
                    <label className="form-label">Organization / Company</label>
                    <input className="form-control" value={form.organization || ''} onChange={set('organization')} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Designation</label>
                    <input className="form-control" value={form.designation || ''} onChange={set('designation')} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Years of experience</label>
                    <input type="number" className="form-control" value={form.experienceYears || ''} onChange={set('experienceYears')} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">LinkedIn URL</label>
                    <input className="form-control" value={form.linkedinUrl || ''} onChange={set('linkedinUrl')} />
                  </div>
                  <div className="col-md-3 d-flex align-items-end">
                    <div className="form-check form-switch">
                      <input className="form-check-input" type="checkbox" id="refAvail"
                             checked={!!form.referralAvailable} onChange={e => setForm({ ...form, referralAvailable: e.target.checked })} />
                      <label className="form-check-label" htmlFor="refAvail">Open to referrals</label>
                    </div>
                  </div>
                  <div className="col-md-3 d-flex align-items-end">
                    <div className="form-check form-switch">
                      <input className="form-check-input" type="checkbox" id="mentAvail"
                             checked={!!form.mentoringAvailable} onChange={e => setForm({ ...form, mentoringAvailable: e.target.checked })} />
                      <label className="form-check-label" htmlFor="mentAvail">Open to mentoring</label>
                    </div>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Career journey</label>
                    <textarea rows={3} className="form-control" value={form.careerJourney || ''} onChange={set('careerJourney')} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Achievements</label>
                    <textarea rows={3} className="form-control" value={form.achievements || ''} onChange={set('achievements')} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Company insights & work culture</label>
                    <textarea rows={3} className="form-control" value={form.companyInsights || ''} onChange={set('companyInsights')} />
                  </div>
                </>
              )}

              {!isAlumni && (
                <>
                  <div className="col-12">
                    <label className="form-label">Bio</label>
                    <textarea rows={3} className="form-control" value={form.bio || ''} onChange={set('bio')} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Career interests</label>
                    <input className="form-control" value={form.careerInterests || ''} onChange={set('careerInterests')} placeholder="Backend Development, SDE roles…" />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Resume (PDF)</label>
                    <div className="d-flex align-items-center gap-2">
                      <input type="file" accept="application/pdf" className="form-control" onChange={handleResume} />
                      {form.resumeUrl && (
                        <a className="btn btn-sm btn-outline-secondary text-nowrap"
                           href={`http://localhost:8082${form.resumeUrl}`} target="_blank" rel="noreferrer">
                          View resume
                        </a>
                      )}
                    </div>
                  </div>
                </>
              )}

              <div className="col-12">
                <button className="btn btn-alumora" disabled={saving}>{saving ? 'Saving…' : 'Save Profile'}</button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
