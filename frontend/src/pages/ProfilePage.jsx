import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { studentApi } from '../api/studentApi'
import { alumniApi } from '../api/alumniApi'
import { extractErrorMessage } from '../api/client'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import FormField from '../components/ui/FormField'
import SelectField from '../components/ui/SelectField'
import SkillsInput from '../components/ui/SkillsInput'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Tabs from '../components/ui/Tabs'
import ProfileCompletionWidget, { calculateProfileCompleteness } from '../components/ProfileCompletionWidget'

const CURRENT_YEAR = new Date().getFullYear()

const DEPARTMENTS = [
  'Computer Science & Applications (MCA / PGDCA)',
  'Social Work (MSW / BSW)',
  'Rural Economics & Management',
  'Gandhian Studies & Peace Research',
  'Gujarati Language & Literature',
  'Hindi Literature & Linguistics',
  'History & Culture',
  'Education & Physical Education',
  'Microbiology & Environmental Science',
  'Journalism & Mass Communication',
  'Library & Information Science',
  'Biotechnology & Applied Sciences',
]

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const isAlumni = user?.role === 'ALUMNI'
  const api = isAlumni ? alumniApi : studentApi
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('academic') // 'academic' | 'professional' | 'documents'
  const [form, setForm] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)

  // Resume state
  const [resumeFile, setResumeFile] = useState(null)
  const [resumeError, setResumeError] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(null)
  const [isUploadingResume, setIsUploadingResume] = useState(false)

  // Achievements state
  const [achievementDraft, setAchievementDraft] = useState({ title: '', description: '', year: CURRENT_YEAR })
  const [isAddingAchievement, setIsAddingAchievement] = useState(false)

  useEffect(() => {
    if (!profile) return
    setForm({
      department: profile.department ?? '',
      batchYear: profile.batchYear ?? '',
      bio: profile.bio ?? '',
      skills: profile.skills ?? [],
      company: profile.company ?? '',
      designation: profile.designation ?? '',
      experienceYears: profile.experienceYears ?? '',
    })
  }, [profile])

  if (!form) {
    return (
      <div className="min-h-screen bg-bg py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="h-64 animate-pulse rounded-3xl bg-surface-alt" />
        </div>
      </div>
    )
  }

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSave = async (e) => {
    e?.preventDefault()
    setIsSaving(true)
    setError(null)
    try {
      await api.updateMyProfile({
        fullName: user.fullName,
        department: form.department || null,
        batchYear: form.batchYear ? Number(form.batchYear) : null,
        bio: form.bio || null,
        avatarUrl: profile?.avatarUrl ?? null,
        skills: form.skills,
        profileCompleted: true,
        ...(isAlumni
          ? {
              company: form.company || null,
              designation: form.designation || null,
              experienceYears: form.experienceYears ? Number(form.experienceYears) : null,
            }
          : {}),
      })
      await refreshProfile()
      toast.success('Profile updated successfully!')
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsSaving(false)
    }
  }

  const handleResumeFileChange = (e) => {
    setResumeError(null)
    const file = e.target.files?.[0]
    if (!file) return

    // Validate size (max 5MB)
    const MAX_SIZE = 5 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      setResumeError('File exceeds the 5MB size limit. Please choose a smaller file.')
      e.target.value = ''
      return
    }

    // Validate extension
    const name = file.name || ''
    const ext = name.includes('.') ? name.split('.').pop().toLowerCase() : ''
    const allowedExtensions = ['pdf', 'doc', 'docx']
    if (!allowedExtensions.includes(ext)) {
      setResumeError('Invalid file type. Only PDF, DOC, and DOCX files are allowed.')
      e.target.value = ''
      return
    }

    // Validate filename characters
    if (name.includes('..') || name.includes('/') || name.includes('\\')) {
      setResumeError('Invalid file name: path traversal characters are not allowed.')
      e.target.value = ''
      return
    }

    setResumeFile(file)
  }

  const handleRemoveResume = () => {
    setResumeFile(null)
    setResumeError(null)
    setUploadProgress(null)
    const input = document.getElementById('profile-resume')
    if (input) input.value = ''
  }

  const handleResumeUpload = async () => {
    if (!resumeFile) return
    setResumeError(null)
    setIsUploadingResume(true)
    try {
      await studentApi.uploadResume(resumeFile, (progressEvent) => {
        if (progressEvent?.total) {
          setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total))
        }
      })
      await refreshProfile()
      toast.success('Resume uploaded successfully!')
      setResumeFile(null)
      setUploadProgress(null)
      const input = document.getElementById('profile-resume')
      if (input) input.value = ''
    } catch (err) {
      const msg = extractErrorMessage(err)
      setResumeError(msg)
      toast.error(msg)
    } finally {
      setIsUploadingResume(false)
    }
  }

  const handleAddAchievement = async () => {
    if (!achievementDraft.title.trim()) return
    setIsAddingAchievement(true)
    try {
      await alumniApi.addAchievement({
        title: achievementDraft.title.trim(),
        description: achievementDraft.description?.trim() || null,
        year: achievementDraft.year ? Number(achievementDraft.year) : null,
      })
      await refreshProfile()
      setAchievementDraft({ title: '', description: '', year: CURRENT_YEAR })
      toast.success('Achievement milestone added!')
    } catch (err) {
      toast.error(extractErrorMessage(err))
    } finally {
      setIsAddingAchievement(false)
    }
  }

  const handleRemoveAchievement = async (id) => {
    if (!window.confirm('Are you sure you want to remove this achievement?')) return
    try {
      await alumniApi.removeAchievement(id)
      await refreshProfile()
      toast.info('Achievement removed')
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  const { percentage } = calculateProfileCompleteness(user, profile)

  const tabItems = [
    { id: 'academic', label: 'Academic Details & Bio', icon: '🏛️' },
    { id: 'professional', label: isAlumni ? 'Career & Skills' : 'Skills & Interests', icon: '💼' },
    { id: 'documents', label: isAlumni ? 'Achievements' : 'Resume & Documents', icon: isAlumni ? '🏆' : '📄' },
  ]

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header Hero Banner */}
        <div className="rounded-3xl border border-border/80 bg-surface shadow-md overflow-hidden">
          <div className="h-32 sm:h-40 bg-gradient-to-r from-primary to-primary-dark relative">
            <div className="absolute inset-0 bg-heritage-pattern opacity-20" />
          </div>

          <div className="px-6 sm:px-8 pb-6 pt-0 relative">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16">
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
                <Avatar
                  name={user?.fullName}
                  src={profile?.avatarUrl}
                  verified={profile?.verified}
                  size="2xl"
                  bordered
                  className="ring-4 ring-surface shadow-md"
                />
                <div className="sm:pb-1">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-text font-serif">
                      {user?.fullName}
                    </h1>
                    <Badge variant={isAlumni ? 'alumni' : 'student'} size="sm">
                      {isAlumni ? 'Alumni' : 'Student'}
                    </Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-text-muted mt-0.5">
                    {user?.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 sm:pb-1">
                <Button
                  onClick={handleSave}
                  loading={isSaving}
                  disabled={isSaving}
                  size="md"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 flex justify-center sm:justify-start">
          <Tabs
            tabs={tabItems}
            activeTab={activeTab}
            onChange={setActiveTab}
            variant="pills"
          />
        </div>

        {/* Tab Content Panes */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form (2 Cols) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {error && (
              <div role="alert" className="rounded-xl bg-error-light p-3.5 text-xs text-error border border-error/20">
                {error}
              </div>
            )}

            {/* TAB 1: Academic & Bio */}
            {activeTab === 'academic' && (
              <Card variant="default" padding="lg">
                <h2 className="text-base font-bold text-text font-serif mb-4">
                  Academic History &amp; Introduction
                </h2>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                  <SelectField
                    label="Vidyapith Faculty / Department"
                    value={form.department}
                    onChange={update('department')}
                    options={DEPARTMENTS}
                    placeholder="Select department"
                  />

                  <FormField
                    label={isAlumni ? 'Graduation / Batch Year' : 'Expected Graduation Year'}
                    type="number"
                    min="1950"
                    max={CURRENT_YEAR + 6}
                    value={form.batchYear}
                    onChange={update('batchYear')}
                  />

                  <FormField
                    label="About / Bio"
                    as="textarea"
                    rows={4}
                    value={form.bio}
                    onChange={update('bio')}
                    maxLength={2000}
                    placeholder="Share your background, passions, and areas you're eager to collaborate on..."
                  />

                  <div className="pt-2">
                    <Button type="submit" loading={isSaving} disabled={isSaving} size="sm">
                      Save Academic Details
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* TAB 2: Professional & Skills */}
            {activeTab === 'professional' && (
              <Card variant="default" padding="lg">
                <h2 className="text-base font-bold text-text font-serif mb-4">
                  {isAlumni ? 'Professional Background & Skills' : 'Skills & Expertise'}
                </h2>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                  {isAlumni && (
                    <>
                      <FormField
                        label="Current Organization / Company"
                        value={form.company}
                        onChange={update('company')}
                        placeholder="e.g. Tata Consultancy Services, ISRO"
                      />

                      <FormField
                        label="Designation / Role"
                        value={form.designation}
                        onChange={update('designation')}
                        placeholder="e.g. Senior Software Architect"
                      />

                      <FormField
                        label="Years of Experience"
                        type="number"
                        min="0"
                        max="60"
                        value={form.experienceYears}
                        onChange={update('experienceYears')}
                      />
                    </>
                  )}

                  <SkillsInput
                    label="Skills & Topic Expertise"
                    skills={form.skills}
                    onChange={(skills) => setForm((f) => ({ ...f, skills }))}
                  />

                  <div className="pt-2">
                    <Button type="submit" loading={isSaving} disabled={isSaving} size="sm">
                      Save Professional Info
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* TAB 3: Student Resume / Alumni Achievements */}
            {activeTab === 'documents' && !isAlumni && (
              <Card variant="default" padding="lg">
                <h2 className="text-base font-bold text-text font-serif mb-2">
                  Resume &amp; CV Management
                </h2>
                <p className="text-xs text-text-muted leading-relaxed mb-6">
                  {profile?.hasResume
                    ? 'You have a resume on file. Connected alumni can review your resume when you request guidance.'
                    : 'No resume uploaded yet. Upload your latest CV so alumni mentors can review it.'}
                </p>

                <div className="p-6 rounded-2xl border-2 border-dashed border-border bg-surface-alt/40 text-center flex flex-col items-center">
                  <span className="text-3xl mb-2">📄</span>
                  <input
                    type="file"
                    id="profile-resume"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeFileChange}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="profile-resume"
                      className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs"
                    >
                      {resumeFile ? 'Change File' : 'Choose New Resume File'}
                    </label>
                    {resumeFile && (
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text-muted hover:text-error hover:border-error/40 transition-colors"
                      >
                        ✕ Remove
                      </button>
                    )}
                  </div>
                  {resumeFile ? (
                    <p className="mt-2 text-xs font-semibold text-text">
                      ✓ {resumeFile.name} ({(resumeFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-text-subtle">
                      Supported formats: PDF, DOC, DOCX up to 5MB
                    </p>
                  )}

                  {resumeError && (
                    <div
                      role="alert"
                      className="mt-3 w-full rounded-lg bg-error-light p-2.5 text-xs font-medium text-error border border-error/20 flex items-start gap-2"
                    >
                      <span className="shrink-0">⚠</span>
                      <span>{resumeError}</span>
                    </div>
                  )}

                  {resumeFile && (
                    <Button
                      type="button"
                      size="sm"
                      className="mt-4"
                      loading={isUploadingResume}
                      disabled={isUploadingResume}
                      onClick={handleResumeUpload}
                    >
                      Upload Selected Resume
                    </Button>
                  )}
                </div>

                {uploadProgress !== null && (
                  <div className="mt-4 flex flex-col gap-1">
                    <div className="flex justify-between text-xs text-text-muted">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-alt">
                      <div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  </div>
                )}
              </Card>
            )}

            {activeTab === 'documents' && isAlumni && (
              <Card variant="default" padding="lg">
                <h2 className="text-base font-bold text-text font-serif mb-2">
                  Career Milestones &amp; Achievements
                </h2>
                <p className="text-xs text-text-muted mb-4">
                  Showcase your accomplishments to the Vidyapith community.
                </p>

                {profile?.achievements?.length > 0 && (
                  <div className="flex flex-col gap-2.5 mb-6">
                    {profile.achievements.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-border-subtle bg-surface-alt/40"
                      >
                        <div>
                          <p className="font-bold text-xs sm:text-sm text-text">
                            {a.title} {a.year && <span className="font-normal text-text-muted">· {a.year}</span>}
                          </p>
                          {a.description && <p className="text-xs text-text-muted mt-1">{a.description}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAchievement(a.id)}
                          className="text-xs text-text-muted hover:text-error transition-colors p-1"
                          aria-label={`Remove ${a.title}`}
                        >
                          ✕ Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Achievement Form */}
                <div className="p-4 rounded-xl bg-surface-alt/60 border border-border-subtle flex flex-col gap-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-text">
                    Add New Achievement
                  </h3>
                  <FormField
                    label="Milestone Title"
                    value={achievementDraft.title}
                    onChange={(e) => setAchievementDraft((d) => ({ ...d, title: e.target.value }))}
                    placeholder="e.g. Published research in Gujarat Historical Society"
                  />
                  <FormField
                    label="Description"
                    as="textarea"
                    rows={2}
                    value={achievementDraft.description}
                    onChange={(e) => setAchievementDraft((d) => ({ ...d, description: e.target.value }))}
                    placeholder="Context about this milestone..."
                  />
                  <FormField
                    label="Year"
                    type="number"
                    min="1950"
                    max={CURRENT_YEAR}
                    value={achievementDraft.year}
                    onChange={(e) => setAchievementDraft((d) => ({ ...d, year: e.target.value }))}
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAddAchievement}
                    loading={isAddingAchievement}
                    disabled={!achievementDraft.title.trim() || isAddingAchievement}
                    className="self-start"
                  >
                    + Save Milestone
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Right Sidebar (1 Col) */}
          <div className="flex flex-col gap-6">
            <ProfileCompletionWidget />

            {/* Quick Links Card */}
            <Card variant="default" padding="md">
              <h3 className="text-sm font-bold text-text font-serif mb-3">
                Account Settings
              </h3>
              <div className="flex flex-col gap-2 text-xs font-semibold">
                <Link
                  to="/notifications/preferences"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-text transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span>⚙️</span> Email Notifications
                  </span>
                  <span>→</span>
                </Link>
                <Link
                  to="/connections"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-text transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span>👥</span> Manage Connections
                  </span>
                  <span>→</span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
