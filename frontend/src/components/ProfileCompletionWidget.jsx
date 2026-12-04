import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from './ui/Button'

export function calculateProfileCompleteness(user, profile) {
  if (!user || user.role === 'ADMIN') return { percentage: 100, missing: [] }
  if (!profile) return { percentage: 20, missing: ['Complete basic profile'] }

  const isAlumni = user.role === 'ALUMNI'
  let totalScore = 0
  const missing = []

  // Name & Role from auth (always 20%)
  totalScore += 20

  // Department (15%)
  if (profile.department?.trim()) totalScore += 15
  else missing.push('Add your Vidyapith department')

  // Batch / Year (15%)
  if (profile.batchYear) totalScore += 15
  else missing.push('Add your batch or graduation year')

  // Bio (15%)
  if (profile.bio?.trim()) totalScore += 15
  else missing.push('Write a short bio')

  // Skills (15%)
  if (profile.skills && profile.skills.length > 0) totalScore += 15
  else missing.push('Add your skills & expertise')

  if (isAlumni) {
    // Company & designation (10%)
    if (profile.company?.trim() || profile.designation?.trim()) totalScore += 10
    else missing.push('Add your current role & company')

    // Achievements (10%)
    if (profile.achievements && profile.achievements.length > 0) totalScore += 10
    else missing.push('Add at least one career milestone')
  } else {
    // Student: Resume uploaded (20%)
    if (profile.hasResume) totalScore += 20
    else missing.push('Upload your resume')
  }

  return {
    percentage: Math.min(100, totalScore),
    missing,
  }
}

export default function ProfileCompletionWidget({ compact = false, className = '' }) {
  const { user, profile } = useAuth()
  if (!user || user.role === 'ADMIN') return null

  const { percentage, missing } = calculateProfileCompleteness(user, profile)

  if (percentage === 100) return null

  if (compact) {
    return (
      <Link
        to="/profile"
        className={`group flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-alt/70 border border-border/80 hover:bg-surface-hover transition-colors ${className}`}
      >
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-semibold mb-1">
            <span className="text-text">Profile setup</span>
            <span className="text-primary">{percentage}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/60">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
        <span className="text-xs font-bold text-primary group-hover:translate-x-0.5 transition-transform">
          →
        </span>
      </Link>
    )
  }

  return (
    <div className={`p-5 rounded-2xl bg-gradient-to-br from-surface to-accent-light/30 border border-accent/30 card-warm-shadow ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-accent/15 text-[11px] font-bold uppercase tracking-wider text-accent-dark mb-1.5">
            Profile Completion
          </span>
          <h3 className="text-base font-bold text-text font-serif">
            Your profile is {percentage}% complete
          </h3>
          <p className="mt-1 text-xs text-text-muted leading-relaxed">
            A complete profile helps you connect with {user.role === 'STUDENT' ? 'mentors and alumni' : 'students and fellow alumni'}.
          </p>
        </div>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-surface border border-accent/30 text-base font-extrabold text-primary shadow-xs">
          {percentage}%
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-alt border border-border-subtle">
        <div
          className="h-full bg-gradient-to-r from-accent to-primary transition-all duration-500 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {missing.length > 0 && (
        <ul className="mt-3.5 flex flex-col gap-1.5 text-xs text-text-muted">
          {missing.slice(0, 2).map((item, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <span className="text-accent-dark font-bold text-xs">○</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        <Button as={Link} to="/profile" size="sm" variant="outline" className="w-full">
          Complete Profile
        </Button>
      </div>
    </div>
  )
}
