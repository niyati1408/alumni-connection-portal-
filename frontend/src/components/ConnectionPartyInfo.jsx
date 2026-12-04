import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { studentApi } from '../api/studentApi'
import { alumniApi } from '../api/alumniApi'
import Avatar from './ui/Avatar'
import Badge from './ui/Badge'

/** Resolves and displays rich party information (Avatar, Name, Subtitle, Role badge) */
export default function ConnectionPartyInfo({ userId, role, showAvatar = true, size = 'md' }) {
  const [info, setInfo] = useState(null)

  useEffect(() => {
    setInfo(null)
    const fetcher = role === 'ALUMNI' ? alumniApi.getProfile(userId) : studentApi.getPublicProfile(userId)
    fetcher.then(setInfo).catch(() => setInfo({ fullName: 'Vidyapith Member' }))
  }, [userId, role])

  if (!info) {
    return (
      <div className="flex items-center gap-3">
        {showAvatar && <div className="h-10 w-10 animate-pulse rounded-full bg-surface-alt" />}
        <div className="flex flex-col gap-1.5">
          <div className="h-4 w-28 animate-pulse rounded-md bg-surface-alt" />
          <div className="h-3 w-20 animate-pulse rounded-md bg-surface-alt" />
        </div>
      </div>
    )
  }

  const to = role === 'ALUMNI' ? `/alumni/${userId}` : undefined
  const subtitle =
    role === 'ALUMNI'
      ? [info.designation, info.company].filter(Boolean).join(' at ') || info.department || 'Alumnus'
      : [info.department, info.batchYear ? `Class of ${info.batchYear}` : null].filter(Boolean).join(' · ') || 'Student'

  return (
    <div className="flex items-center gap-3">
      {showAvatar && (
        <Avatar
          name={info.fullName}
          src={info.avatarUrl}
          verified={info.verified}
          size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md'}
          bordered
        />
      )}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {to ? (
            <Link to={to} className="font-bold text-sm text-text hover:text-primary transition-colors truncate">
              {info.fullName}
            </Link>
          ) : (
            <span className="font-bold text-sm text-text truncate">{info.fullName}</span>
          )}
          <Badge
            variant={role === 'ALUMNI' ? 'alumni' : 'student'}
            size="sm"
          >
            {role === 'ALUMNI' ? 'Alumni' : 'Student'}
          </Badge>
        </div>
        {subtitle && <p className="text-xs text-text-muted truncate mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
