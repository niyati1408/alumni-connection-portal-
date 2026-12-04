import { useEffect, useState } from 'react'
import { adminApi } from '../api/adminApi'
import { extractErrorMessage } from '../api/client'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Tabs from '../components/ui/Tabs'
import StatsCard from '../components/ui/StatsCard'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import FormField from '../components/ui/FormField'

const TABS = [
  { id: 'users', label: 'User Directory', icon: '👥' },
  { id: 'verification', label: 'Alumni Verification Queue', icon: '🛡️' },
  { id: 'posts', label: 'Post Moderation', icon: '📰' },
  { id: 'events', label: 'Event Moderation', icon: '📅' },
  { id: 'log', label: 'Audit Log', icon: '📜' },
]

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null)
  const [tab, setTab] = useState('users')
  const [items, setItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const toast = useToast()

  // Reason modal for moderation
  const [moderationModal, setModerationModal] = useState({
    isOpen: false,
    type: null, // 'post' | 'event'
    id: null,
    reason: '',
  })

  useEffect(() => {
    adminApi.getAnalytics().then(setAnalytics).catch(() => {})
  }, [])

  const load = () => {
    setIsLoading(true)
    setError(null)
    const request =
      tab === 'users'
        ? adminApi.listUsers({ size: 50 })
        : tab === 'verification'
        ? adminApi.listUnverifiedAlumni({ size: 50 })
        : tab === 'posts'
        ? adminApi.listPosts({ size: 50 })
        : tab === 'events'
        ? adminApi.listEvents({ when: 'upcoming', size: 50 })
        : adminApi.getModerationLog({ size: 50 })

    request
      .then((data) => setItems(data.content || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  useEffect(load, [tab])

  const runAction = async (id, fn, successMsg) => {
    setBusyId(id)
    setError(null)
    try {
      await fn()
      if (successMsg) toast.success(successMsg)
      load()
      adminApi.getAnalytics().then(setAnalytics).catch(() => {})
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setBusyId(null)
    }
  }

  const handleModerationSubmit = async () => {
    const { type, id, reason } = moderationModal
    if (!id) return
    setModerationModal({ isOpen: false, type: null, id: null, reason: '' })

    if (type === 'post') {
      await runAction(
        id,
        () => adminApi.deletePost(id, reason.trim() || 'Content removed by moderator'),
        'Post removed by moderator'
      )
    } else if (type === 'event') {
      await runAction(
        id,
        () => adminApi.cancelEvent(id, reason.trim() || 'Event cancelled by moderator'),
        'Event cancelled by moderator'
      )
    }
  }

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="admin" size="sm">Administration &amp; Governance</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Alumora Admin Console
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Oversee user verification, verify credentials, and moderate community posts and events.
            </p>
          </div>
        </div>

        {/* Analytics Grid */}
        {analytics && (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatsCard label="Total Users" value={analytics.totalUsers} icon="👥" variant="primary" />
            <StatsCard label="Students" value={analytics.totalStudents} icon="🎓" />
            <StatsCard label="Alumni" value={analytics.totalAlumni} icon="🏛️" />
            <StatsCard
              label="Pending Verifications"
              value={analytics.pendingVerifications}
              icon="🛡️"
              variant={analytics.pendingVerifications > 0 ? 'accent' : 'default'}
            />
          </div>
        )}

        {/* Tab Strip */}
        <div className="mt-8 flex justify-start overflow-x-auto pb-2">
          <Tabs tabs={TABS} activeTab={tab} onChange={setTab} variant="pills" />
        </div>

        {error && (
          <div role="alert" className="mt-6 rounded-xl bg-error-light p-3.5 text-xs text-error border border-error/20">
            {error}
          </div>
        )}

        {/* Tab Content Panes */}
        <div className="mt-6">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon="🛡️"
              title="No items found in this section"
              description="The moderation and verification queue is completely clear."
              className="mt-6"
            />
          ) : (
            <div className="flex flex-col gap-3">
              {/* TAB: USERS */}
              {tab === 'users' &&
                items.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 rounded-2xl border border-border/80 bg-surface shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={u.fullName} size="md" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-text">{u.fullName}</span>
                          <Badge variant={u.role === 'STUDENT' ? 'student' : u.role === 'ALUMNI' ? 'alumni' : 'admin'} size="sm">
                            {u.role}
                          </Badge>
                          {!u.active && (
                            <Badge variant="error" size="sm">Deactivated</Badge>
                          )}
                        </div>
                        <p className="text-xs text-text-muted mt-0.5">
                          {u.email} {!u.emailVerified && '· ⚠️ Email unverified'}
                        </p>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant={u.active ? 'outline' : 'primary'}
                      loading={busyId === u.id}
                      disabled={busyId === u.id}
                      onClick={() =>
                        runAction(
                          u.id,
                          () => adminApi.setUserActive(u.id, !u.active),
                          u.active ? 'User account deactivated' : 'User account activated'
                        )
                      }
                    >
                      {u.active ? 'Deactivate Account' : 'Activate Account'}
                    </Button>
                  </div>
                ))}

              {/* TAB: VERIFICATION QUEUE */}
              {tab === 'verification' &&
                items.map((a) => (
                  <div
                    key={a.userId}
                    className="p-4 rounded-2xl border border-border/80 bg-surface shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={a.fullName} size="md" />
                      <div>
                        <span className="font-bold text-sm text-text">{a.fullName}</span>
                        <p className="text-xs text-text-muted mt-0.5">
                          {[a.designation, a.company].filter(Boolean).join(' at ') || 'Alumnus'}
                        </p>
                        <p className="text-[11px] text-text-subtle">
                          🏛️ {[a.department, a.batchYear].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        loading={busyId === a.userId}
                        disabled={busyId === a.userId}
                        onClick={() =>
                          runAction(
                            a.userId,
                            () => adminApi.verifyAlumni(a.userId),
                            `Alumnus ${a.fullName} verified successfully!`
                          )
                        }
                      >
                        ✓ Verify Alumnus
                      </Button>
                    </div>
                  </div>
                ))}

              {/* TAB: POSTS */}
              {tab === 'posts' &&
                items.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl border border-border/80 bg-surface shadow-2xs flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-xs text-text">{p.authorFullName}</span>
                        <span className="text-[11px] text-text-subtle">#{p.id}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-text leading-relaxed line-clamp-2">
                        {p.content}
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="danger-outline"
                      onClick={() =>
                        setModerationModal({
                          isOpen: true,
                          type: 'post',
                          id: p.id,
                          reason: '',
                        })
                      }
                    >
                      Delete Post
                    </Button>
                  </div>
                ))}

              {/* TAB: EVENTS */}
              {tab === 'events' &&
                items.map((e) => (
                  <div
                    key={e.id}
                    className="p-4 rounded-2xl border border-border/80 bg-surface shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <span className="font-bold text-sm text-text">{e.title}</span>
                      <p className="text-xs text-text-muted mt-0.5">
                        {new Date(e.dateTime).toLocaleString()} · Host: {e.createdByFullName}
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="danger-outline"
                      onClick={() =>
                        setModerationModal({
                          isOpen: true,
                          type: 'event',
                          id: e.id,
                          reason: '',
                        })
                      }
                    >
                      Cancel Event
                    </Button>
                  </div>
                ))}

              {/* TAB: AUDIT LOG */}
              {tab === 'log' &&
                items.map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-xl border border-border/60 bg-surface text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-text">{m.moderatorFullName}</span>
                      <span className="text-text-muted">
                        {' '}
                        performed action <span className="font-semibold text-primary">{m.action}</span> on{' '}
                        {m.targetType} #{m.targetId}
                      </span>
                      {m.reason && <span className="text-text-subtle italic"> — "{m.reason}"</span>}
                    </div>
                    <span className="text-[10px] text-text-subtle shrink-0">
                      {new Date(m.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Moderation Reason Modal */}
      {moderationModal.isOpen && (
        <Modal
          isOpen={moderationModal.isOpen}
          onClose={() => setModerationModal({ isOpen: false, type: null, id: null, reason: '' })}
          title={`Confirm ${moderationModal.type === 'post' ? 'Post Deletion' : 'Event Cancellation'}`}
          description="Provide an administrative reason for this moderation audit entry."
        >
          <div className="flex flex-col gap-4">
            <FormField
              label="Moderation Reason"
              value={moderationModal.reason}
              onChange={(e) =>
                setModerationModal((m) => ({ ...m, reason: e.target.value }))
              }
              placeholder="e.g. Violation of community guidelines, inaccurate information, or spam..."
              autoFocus
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setModerationModal({ isOpen: false, type: null, id: null, reason: '' })}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={handleModerationSubmit}
              >
                Confirm Moderation Action
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
