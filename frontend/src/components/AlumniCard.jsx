import { Link } from 'react-router-dom'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'
import ConnectButton from './ConnectButton'

export default function AlumniCard({ alumnus, onStatusChange }) {
  const title = [alumnus.designation, alumnus.company].filter(Boolean).join(' at ')
  const education = [alumnus.department, alumnus.batchYear ? `Class of ${alumnus.batchYear}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-surface p-5 card-warm-shadow card-hover-effect">
      <div>
        {/* Header with Avatar & Details */}
        <div className="flex items-start gap-3.5">
          <Avatar
            name={alumnus.fullName}
            src={alumnus.avatarUrl}
            verified={alumnus.verified}
            size="lg"
            bordered
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link
                to={`/alumni/${alumnus.userId}`}
                className="font-bold text-base text-text hover:text-primary transition-colors truncate"
              >
                {alumnus.fullName}
              </Link>
              {alumnus.verified && (
                <Badge variant="verified" size="sm">
                  Verified
                </Badge>
              )}
            </div>

            <p className="text-xs font-medium text-text-muted truncate mt-0.5">
              {title || 'Vidyapith Alumnus'}
            </p>
            {education && (
              <p className="text-[11px] text-text-subtle truncate mt-0.5">
                🏛️ {education}
              </p>
            )}
          </div>
        </div>

        {/* Bio snippet if available */}
        {alumnus.bio && (
          <p className="mt-3 text-xs text-text-muted line-clamp-2 leading-relaxed">
            {alumnus.bio}
          </p>
        )}

        {/* Skills Tag Cloud */}
        {alumnus.skills && alumnus.skills.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {alumnus.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-surface-alt px-2 py-0.5 text-[11px] font-medium text-text-muted border border-border-subtle"
              >
                {skill}
              </span>
            ))}
            {alumnus.skills.length > 3 && (
              <span className="rounded-md bg-surface-alt/60 px-1.5 py-0.5 text-[10px] font-semibold text-text-subtle">
                +{alumnus.skills.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3.5 border-t border-border/60 flex items-center justify-between gap-2">
        <Link
          to={`/alumni/${alumnus.userId}`}
          className="text-xs font-semibold text-text-muted hover:text-primary transition-colors"
        >
          View Profile →
        </Link>
        <ConnectButton
          userId={alumnus.userId}
          role="ALUMNI"
          size="sm"
          onStatusChange={onStatusChange}
        />
      </div>
    </div>
  )
}
