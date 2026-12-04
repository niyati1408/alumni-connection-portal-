import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { calculateProfileCompleteness } from '../components/ProfileCompletionWidget'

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

export default function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const isAlumni = user?.role === 'ALUMNI'
  const api = isAlumni ? alumniApi : studentApi

  const totalSteps = isAlumni ? 4 : 4
  const [step, setStep] = useState(1)

  const [form, setForm] = useState({
    department: profile?.department ?? '',
    batchYear: profile?.batchYear ?? '',
    bio: profile?.bio ?? '',
    skills: profile?.skills ?? [],
    company: profile?.company ?? '',
    designation: profile?.designation ?? '',
    experienceYears: profile?.experienceYears ?? '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Student resume state
  const [resumeFile, setResumeFile] = useState(null)
  const [resumeError, setResumeError] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(null)

  // Alumni achievements state
  const [achievements, setAchievements] = useState([])
  const [achievementDraft, setAchievementDraft] = useState({ title: '', description: '', year: CURRENT_YEAR })

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const buildPayload = (profileCompleted) => ({
    fullName: user.fullName,
    department: form.department || null,
    batchYear: form.batchYear ? Number(form.batchYear) : null,
    bio: form.bio || null,
    avatarUrl: profile?.avatarUrl ?? null,
    skills: form.skills,
    profileCompleted,
    ...(isAlumni
      ? {
          company: form.company || null,
          designation: form.designation || null,
          experienceYears: form.experienceYears ? Number(form.experienceYears) : null,
        }
      : {}),
  })

  const handleFileChange = (e) => {
    setResumeError(null)
    setSubmitError(null)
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

    // Validate filename characters (prevent traversal and unsafe characters)
    if (name.includes('..') || name.includes('/') || name.includes('\\')) {
      setResumeError('Invalid file name: path traversal characters are not allowed.')
      e.target.value = ''
      return
    }

    setResumeFile(file)
  }

  const handleRemoveFile = () => {
    setResumeFile(null)
    setResumeError(null)
    setUploadProgress(null)
    const input = document.getElementById('resume-file')
    if (input) input.value = ''
  }

  const handleNext = async (e) => {
    e?.preventDefault()
    setSubmitError(null)

    if (step < totalSteps) {
      // Save progress so far to backend
      try {
        await api.updateMyProfile(buildPayload(false))
      } catch {
        // Non-blocking for intermediate steps
      }
      setStep((s) => s + 1)
    } else {
      await handleFinish()
    }
  }

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1))
  }

  const addAchievementDraft = () => {
    if (!achievementDraft.title.trim()) return
    setAchievements((list) => [...list, achievementDraft])
    setAchievementDraft({ title: '', description: '', year: CURRENT_YEAR })
    toast.success('Achievement added!')
  }

  const handleFinish = async () => {
    if (isSubmitting) return
    setSubmitError(null)
    setIsSubmitting(true)
    try {
      // If student uploaded a resume
      if (!isAlumni && resumeFile) {
        try {
          await studentApi.uploadResume(resumeFile, (progressEvent) => {
            if (progressEvent?.total) {
              setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total))
            }
          })
        } catch (uploadErr) {
          const uploadMsg = extractErrorMessage(uploadErr)
          throw new Error(`Resume upload failed: ${uploadMsg}`)
        }
      }

      // If alumni added achievements
      if (isAlumni && achievements.length > 0) {
        for (const a of achievements) {
          try {
            await alumniApi.addAchievement({
              title: a.title,
              description: a.description || null,
              year: a.year ? Number(a.year) : null,
            })
          } catch {
            // Ignore single achievement error
          }
        }
      }

      // Mark profileCompleted: true
      await api.updateMyProfile(buildPayload(true))
      await refreshProfile()
      toast.success('Onboarding complete! Welcome to your Vidyapith dashboard.')
      navigate('/dashboard')
    } catch (error) {
      const msg = error.message && error.message.startsWith('Resume upload failed:')
        ? error.message
        : extractErrorMessage(error)
      setSubmitError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  const simulatedProfile = {
    ...profile,
    ...form,
    hasResume: !!resumeFile || profile?.hasResume,
    achievements: isAlumni ? [...(profile?.achievements || []), ...achievements] : [],
  }
  const { percentage } = calculateProfileCompleteness(user, simulatedProfile)

  return (
    <div className="min-h-[calc(100vh-8rem)] py-12 px-4 sm:px-6 bg-heritage-pattern">
      <div className="mx-auto max-w-2xl">
        {/* Header with Step Indicator */}
        <div className="text-center mb-8">
          <Badge variant={isAlumni ? 'alumni' : 'student'} size="md" className="mb-2">
            {isAlumni ? '🏛️ Alumni Onboarding' : '🎓 Student Onboarding'}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-text font-serif">
            {step === 1 && 'Vidyapith Academic Details'}
            {step === 2 && (isAlumni ? 'Professional Information' : 'Skills & Career Interests')}
            {step === 3 && (isAlumni ? 'Contributions & Achievements' : 'Resume & Career Documents')}
            {step === 4 && 'Review Your Profile'}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-text-muted">
            Step {step} of {totalSteps} — {percentage}% complete
          </p>

          {/* Stepper progress bar */}
          <div className="mt-4 flex items-center gap-2 max-w-xs mx-auto">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  step > i + 1
                    ? 'bg-success'
                    : step === i + 1
                    ? 'bg-primary'
                    : 'bg-border'
                }`}
              />
            ))}
          </div>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-xl">
          {/* STEP 1: Academic Details */}
          {step === 1 && (
            <div className="flex flex-col gap-4">
              <SelectField
                label="Vidyapith Faculty / Department"
                value={form.department}
                onChange={update('department')}
                options={DEPARTMENTS}
                placeholder="Select your department"
                required
              />

              <FormField
                label={isAlumni ? 'Graduation / Batch Year' : 'Expected Graduation Year'}
                type="number"
                min="1950"
                max={CURRENT_YEAR + 6}
                value={form.batchYear}
                onChange={update('batchYear')}
                placeholder={`e.g. ${isAlumni ? '2020' : CURRENT_YEAR + 1}`}
                required
              />

              <FormField
                label="About You / Bio"
                as="textarea"
                rows={3}
                value={form.bio}
                onChange={update('bio')}
                maxLength={2000}
                placeholder="Tell batchmates and students a bit about your background, passions, and goals..."
                helperText="A warm bio helps others get to know you."
              />

              <div className="mt-4 flex justify-end gap-3 pt-4 border-t border-border/80">
                <Button onClick={handleNext}>
                  Next: {isAlumni ? 'Professional Details' : 'Skills & Interests'} →
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Student Skills / Alumni Professional Details */}
          {step === 2 && !isAlumni && (
            <div className="flex flex-col gap-4">
              <p className="text-xs text-text-muted">
                Add skills you possess or are actively developing. Connected alumni can see these when offering mentorship or referrals.
              </p>

              <SkillsInput
                label="Skills & Expertise"
                skills={form.skills}
                onChange={(skills) => setForm((f) => ({ ...f, skills }))}
              />

              <div className="mt-6 flex justify-between gap-3 pt-4 border-t border-border/80">
                <Button variant="ghost" onClick={handleBack}>
                  ← Back
                </Button>
                <Button onClick={handleNext}>
                  Next: Resume Upload →
                </Button>
              </div>
            </div>
          )}

          {step === 2 && isAlumni && (
            <div className="flex flex-col gap-4">
              <FormField
                label="Current Organization / Company"
                value={form.company}
                onChange={update('company')}
                placeholder="e.g. Tata Consultancy Services, ISRO, Vidyapith Faculty"
              />

              <FormField
                label="Current Job Title / Designation"
                value={form.designation}
                onChange={update('designation')}
                placeholder="e.g. Senior Software Architect, Program Director, Assistant Professor"
              />

              <FormField
                label="Years of Experience"
                type="number"
                min="0"
                max="60"
                value={form.experienceYears}
                onChange={update('experienceYears')}
                placeholder="e.g. 5"
              />

              <SkillsInput
                label="Core Skills & Industry Areas"
                skills={form.skills}
                onChange={(skills) => setForm((f) => ({ ...f, skills }))}
              />

              <div className="mt-6 flex justify-between gap-3 pt-4 border-t border-border/80">
                <Button variant="ghost" onClick={handleBack}>
                  ← Back
                </Button>
                <Button onClick={handleNext}>
                  Next: Achievements &amp; Highlights →
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Student Resume / Alumni Achievements */}
          {step === 3 && !isAlumni && (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-bold text-text">Resume &amp; CV Upload</h3>
                <p className="mt-1 text-xs text-text-muted leading-relaxed">
                  Upload your resume in PDF, DOC, or DOCX format (Max 5MB). Connected alumni can review your resume and offer personalized feedback.
                </p>
              </div>

              <div className="p-6 rounded-2xl border-2 border-dashed border-border bg-surface-alt/40 text-center flex flex-col items-center">
                <span className="text-3xl mb-2">📄</span>
                <input
                  type="file"
                  id="resume-file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="resume-file"
                    className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs"
                  >
                    {resumeFile ? 'Change Selected File' : 'Choose File'}
                  </label>
                  {resumeFile && (
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-text-muted hover:text-error hover:border-error/40 transition-colors"
                    >
                      ✕ Remove
                    </button>
                  )}
                </div>
                {resumeFile ? (
                  <p className="mt-2 text-xs font-semibold text-text">
                    ✓ Selected: {resumeFile.name} ({(resumeFile.size / (1024 * 1024)).toFixed(2)} MB)
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-text-subtle">
                    PDF, DOC, DOCX up to 5MB (Optional — you can skip and upload later)
                  </p>
                )}
              </div>

              {resumeError && (
                <div
                  role="alert"
                  className="rounded-lg bg-error-light p-3 text-xs font-medium text-error border border-error/20 flex items-start gap-2"
                >
                  <span className="shrink-0">⚠</span>
                  <span>{resumeError}</span>
                </div>
              )}

              {uploadProgress !== null && (
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs text-text-muted">
                    <span>Uploading resume...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-alt">
                    <div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              <div className="mt-6 flex justify-between gap-3 pt-4 border-t border-border/80">
                <Button variant="ghost" onClick={handleBack}>
                  ← Back
                </Button>
                <Button onClick={handleNext}>
                  Next: Review &amp; Finish →
                </Button>
              </div>
            </div>
          )}

          {step === 3 && isAlumni && (
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-bold text-text">Career Highlights &amp; Milestones</h3>
                <p className="mt-1 text-xs text-text-muted leading-relaxed">
                  Share key career accomplishments, awards, publications, or projects.
                </p>
              </div>

              {achievements.length > 0 && (
                <div className="flex flex-col gap-2">
                  {achievements.map((a, i) => (
                    <div key={i} className="flex items-start justify-between gap-2 p-3 rounded-xl bg-surface-alt border border-border-subtle text-xs">
                      <div>
                        <p className="font-bold text-text">{a.title} {a.year && <span className="font-normal text-text-muted">({a.year})</span>}</p>
                        {a.description && <p className="text-text-muted mt-0.5">{a.description}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setAchievements(achievements.filter((_, idx) => idx !== i))}
                        className="text-text-muted hover:text-error text-xs p-1"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-4 rounded-xl bg-surface-alt/50 border border-border-subtle flex flex-col gap-3">
                <FormField
                  label="Achievement / Milestone Title"
                  value={achievementDraft.title}
                  onChange={(e) => setAchievementDraft((d) => ({ ...d, title: e.target.value }))}
                  placeholder="e.g. Lead Architect for Gujarat Smart City project"
                />
                <FormField
                  label="Description (optional)"
                  as="textarea"
                  rows={2}
                  value={achievementDraft.description}
                  onChange={(e) => setAchievementDraft((d) => ({ ...d, description: e.target.value }))}
                  placeholder="Brief context on this milestone..."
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
                  variant="outline"
                  size="sm"
                  onClick={addAchievementDraft}
                  disabled={!achievementDraft.title.trim()}
                  className="self-start"
                >
                  + Add Milestone
                </Button>
              </div>

              <div className="mt-6 flex justify-between gap-3 pt-4 border-t border-border/80">
                <Button variant="ghost" onClick={handleBack}>
                  ← Back
                </Button>
                <Button onClick={handleNext}>
                  Next: Review &amp; Finish →
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: Review & Finalize */}
          {step === 4 && (
            <div className="flex flex-col gap-5">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-primary-subtle to-accent-light/30 border border-primary/20 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Profile Completeness
                  </p>
                  <p className="text-xl font-extrabold text-text font-serif mt-0.5">
                    Your profile is {percentage}% complete!
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-base font-extrabold text-primary shadow-xs">
                  {percentage}%
                </div>
              </div>

              <div className="flex flex-col gap-3 text-xs divide-y divide-border/60">
                <div className="flex items-center justify-between py-2">
                  <span className="text-text-muted">Full Name</span>
                  <span className="font-bold text-text">{user?.fullName}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-text-muted">Role</span>
                  <Badge variant={isAlumni ? 'alumni' : 'student'} size="sm">
                    {isAlumni ? 'Alumnus' : 'Student'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-text-muted">Department</span>
                  <span className="font-bold text-text text-right max-w-xs truncate">{form.department || 'Not specified'}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-text-muted">Batch Year</span>
                  <span className="font-bold text-text">{form.batchYear || 'Not specified'}</span>
                </div>
                {isAlumni && (
                  <>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-text-muted">Current Role</span>
                      <span className="font-bold text-text text-right">{[form.designation, form.company].filter(Boolean).join(' at ') || 'Not specified'}</span>
                    </div>
                  </>
                )}
                <div className="flex items-start justify-between py-2">
                  <span className="text-text-muted">Skills</span>
                  <span className="font-bold text-text text-right max-w-xs">
                    {form.skills.length > 0 ? form.skills.join(', ') : 'None added'}
                  </span>
                </div>
                {!isAlumni && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-text-muted">Resume Document</span>
                    <span className="font-bold text-text text-right max-w-xs truncate">
                      {resumeFile ? `📄 ${resumeFile.name}` : (profile?.hasResume ? '📄 Previously uploaded' : 'None attached (optional)')}
                    </span>
                  </div>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg bg-error-light p-3 text-xs font-medium text-error border border-error/20 flex items-start gap-2"
                >
                  <span className="shrink-0">⚠</span>
                  <span>{submitError}</span>
                </div>
              )}

              <div className="mt-6 flex justify-between gap-3 pt-4 border-t border-border/80">
                <Button variant="ghost" onClick={handleBack} disabled={isSubmitting}>
                  ← Back
                </Button>
                <Button
                  onClick={handleFinish}
                  size="md"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Finalizing Profile...' : 'Complete & Launch Dashboard →'}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
