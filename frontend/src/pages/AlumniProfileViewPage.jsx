import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { alumniApi } from '../api/alumniApi'
import { connectionApi } from '../api/connectionApi'
import { studentApi } from '../api/studentApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Modal from '../components/ui/Modal'
import ConnectButton from '../components/ConnectButton'

export default function AlumniProfileViewPage() {
  const { userId } = useParams()
  const { user } = useAuth()
  const toast = useToast()

  const [profile, setProfile] = useState(null)
  const [error, setError] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Resume review state
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewStatus, setReviewStatus] = useState(null) // null | 'sending' | 'sent'
  const [reviewError, setReviewError] = useState(null)

  useEffect(() => {
    setIsLoading(true)
    setError(null)
    setProfile(null)
    alumniApi
      .getProfile(userId)
      .then(setProfile)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [userId])

  useEffect(() => {
    if (!user) return
    connectionApi
      .getStatus(userId)
      .then((data) => setIsConnected(data.status === 'ACCEPTED'))
      .catch(() => setIsConnected(false))
  }, [userId, user])

  const submitReviewRequest = async () => {
    setReviewStatus('sending')
    setReviewError(null)
    try {
      await studentApi.requestResumeReview({
        alumniUserId: Number(userId),
        message: reviewMessage.trim() || null,
      })
      setReviewStatus('sent')
      toast.success(`Resume review request sent to ${profile.fullName}!`)
      setShowReviewModal(false)
    } catch (err) {
      const msg = extractErrorMessage(err)
      setReviewError(msg)
      setReviewStatus(null)
      toast.error(msg)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="h-64 animate-pulse rounded-3xl bg-surface-alt" />
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-bg py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-md text-center">
          <Card variant="default" padding="lg">
            <span className="text-3xl block mb-2">⚠️</span>
            <h1 className="text-lg font-bold text-text font-serif">Alumni Profile Not Found</h1>
            <p className="mt-1 text-xs text-text-muted">{error || 'This profile is currently unavailable.'}</p>
            <Button as={Link} to="/alumni" size="sm" className="mt-4">
              Return to Directory
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  const title = [profile.designation, profile.company].filter(Boolean).join(' at ')
  const education = [profile.department, profile.batchYear ? `Class of ${profile.batchYear}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Profile Header Banner */}
        <div className="rounded-3xl border border-border/80 bg-surface shadow-md overflow-hidden">
          {/* Decorative Cover */}
          <div className="h-36 sm:h-44 bg-gradient-to-r from-primary to-primary-dark relative">
            <div className="absolute inset-0 bg-heritage-pattern opacity-20" />
            <div className="absolute bottom-3 right-4">
              <Badge variant="default" size="sm" className="bg-white/20 text-white border-white/30 backdrop-blur-xs">
                Gujarat Vidyapith Alumni
              </Badge>
            </div>
          </div>

          {/* Profile Header Info */}
          <div className="px-6 sm:px-8 pb-8 pt-0 relative">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
                <Avatar
                  name={profile.fullName}
                  src={profile.avatarUrl}
                  verified={profile.verified}
                  size="2xl"
                  bordered
                  className="ring-4 ring-surface shadow-md"
                />
                <div className="sm:pb-2">
                  <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-text font-serif">
                      {profile.fullName}
                    </h1>
                    {profile.verified && (
                      <Badge variant="verified" size="sm">
                        Verified
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-text-muted mt-0.5">
                    {title || 'Vidyapith Alumnus'}
                  </p>
                  {education && (
                    <p className="text-xs text-text-subtle mt-0.5">
                      🏛️ {education}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center sm:justify-end gap-2.5 sm:pb-2">
                <ConnectButton
                  userId={profile.userId}
                  role="ALUMNI"
                  size="md"
                  onStatusChange={(status) => setIsConnected(status === 'ACCEPTED')}
                />

                {user?.role === 'STUDENT' && isConnected && (
                  <Button
                    variant="accent"
                    size="md"
                    onClick={() => setShowReviewModal(true)}
                  >
                    📄 Request Resume Review
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Profile Body Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Info (2 Cols) */}
          <div className="md:col-span-2 flex flex-col gap-8">
            {/* Bio Section */}
            <Card variant="default" padding="lg">
              <h2 className="text-base font-bold text-text font-serif mb-3">
                About &amp; Background
              </h2>
              {profile.bio ? (
                <p className="whitespace-pre-wrap leading-relaxed text-sm text-text">
                  {profile.bio}
                </p>
              ) : (
                <p className="text-xs italic text-text-muted">
                  This alumnus hasn't added a bio yet.
                </p>
              )}
            </Card>

            {/* Achievements Section */}
            <Card variant="default" padding="lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-text font-serif">
                  Career Highlights &amp; Achievements
                </h2>
                {profile.achievements?.length > 0 && (
                  <span className="text-xs font-semibold text-text-muted">
                    {profile.achievements.length} Milestones
                  </span>
                )}
              </div>

              {profile.achievements && profile.achievements.length > 0 ? (
                <div className="flex flex-col gap-3">
                  {profile.achievements.map((a) => (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl border border-border-subtle bg-surface-alt/40 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-text">{a.title}</span>
                        {a.year && (
                          <Badge variant="primary" size="sm">
                            {a.year}
                          </Badge>
                        )}
                      </div>
                      {a.description && (
                        <p className="text-xs text-text-muted leading-relaxed mt-1">
                          {a.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-text-muted">
                  No achievements listed yet.
                </p>
              )}
            </Card>
          </div>

          {/* Sidebar (1 Col) */}
          <div className="flex flex-col gap-6">
            {/* Skills Card */}
            <Card variant="default" padding="md">
              <h3 className="text-sm font-bold text-text font-serif mb-3">
                Skills &amp; Expertise
              </h3>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-surface-alt px-2.5 py-1 text-xs font-medium text-text border border-border-subtle"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-text-muted">No skills added yet.</p>
              )}
            </Card>

            {/* Professional Summary Card */}
            <Card variant="default" padding="md">
              <h3 className="text-sm font-bold text-text font-serif mb-3">
                Vidyapith Snapshot
              </h3>
              <div className="flex flex-col gap-2 text-xs divide-y divide-border/60">
                <div className="flex justify-between py-1.5">
                  <span className="text-text-muted">Faculty</span>
                  <span className="font-semibold text-text text-right max-w-[140px] truncate">{profile.department || '—'}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-text-muted">Graduation</span>
                  <span className="font-semibold text-text">{profile.batchYear || '—'}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-text-muted">Experience</span>
                  <span className="font-semibold text-text">
                    {profile.experienceYears ? `${profile.experienceYears} Years` : '—'}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Resume Review Request Modal */}
      {showReviewModal && (
        <Modal
          isOpen={showReviewModal}
          onClose={() => setShowReviewModal(false)}
          title={`Ask ${profile.fullName} for Resume Review`}
          description="Your uploaded resume will be shared with this alumnus along with your personal note."
        >
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="review-note" className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                Note for Mentor
              </label>
              <textarea
                id="review-note"
                value={reviewMessage}
                onChange={(e) => setReviewMessage(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder="e.g. Hi! I am preparing for software engineering roles and would love your guidance on tailoring my resume for industry openings..."
                className="w-full rounded-xl border border-border/80 bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-subtle/60 focus:border-primary focus-visible:outline-2 focus-visible:outline-primary"
              />
              <span className="text-[11px] text-text-subtle text-right block mt-1">
                {reviewMessage.length}/500
              </span>
            </div>

            {reviewError && (
              <p role="alert" className="text-xs text-error bg-error-light/50 p-2.5 rounded-lg border border-error/20">
                {reviewError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
              <Button variant="ghost" size="sm" onClick={() => setShowReviewModal(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="accent"
                loading={reviewStatus === 'sending'}
                disabled={reviewStatus === 'sending'}
                onClick={submitReviewRequest}
              >
                Send Resume Review Request
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
