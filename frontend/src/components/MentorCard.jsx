import { Link } from 'react-router-dom'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'
import Button from './ui/Button'
import ConnectButton from './ConnectButton'

export default function MentorCard({ mentor, onConnect }) {
  const title = [mentor.designation, mentor.company].filter(Boolean).join(' at ')
  const education = [mentor.department, mentor.batchYear ? `Class of ${mentor.batchYear}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-accent/20 bg-gradient-to-b from-surface to-accent-light/10 p-5 card-warm-shadow card-hover-effect">
      <div>
        <div className="flex items-start justify-between gap-3">
          <Avatar
            name={mentor.fullName}
            src={mentor.avatarUrl}
            verified={mentor.verified}
            size="lg"
            bordered
          />
          <Badge variant="accent" size="sm" dot>
            Mentorship Available
          </Badge>
        </div>

        <div className="mt-3">
          <Link
            to={`/alumni/${mentor.userId}`}
            className="font-bold text-base text-text hover:text-primary transition-colors block truncate"
          >
            {mentor.fullName}
          </Link>
          <p className="text-xs font-semibold text-accent-dark truncate mt-0.5">
            {title || 'Industry Professional'}
          </p>
          {education && (
            <p className="text-[11px] text-text-muted truncate mt-0.5">
              🏛️ {education}
            </p>
          )}
        </div>

        {mentor.bio && (
          <p className="mt-3 text-xs text-text-muted line-clamp-2 leading-relaxed">
            "{mentor.bio}"
          </p>
        )}

        {mentor.skills && mentor.skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {mentor.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-text border border-border-subtle"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
        <Link
          to={`/alumni/${mentor.userId}`}
          className="text-xs font-semibold text-text-muted hover:text-primary transition-colors"
        >
          View Mentor Profile →
        </Link>
        <ConnectButton userId={mentor.userId} role="ALUMNI" size="sm" />
      </div>
    </div>
  )
}
