import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { eventApi } from '../api/eventApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'

function formatDateTime(iso) {
  return new Date(iso).toLocaleString([], {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function EventDetailPage() {
  const { eventId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [event, setEvent] = useState(null)
  const [attendees, setAttendees] = useState(null)
  const [error, setError] = useState(null)
  const [isBusy, setIsBusy] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const load = () => {
    setIsLoading(true)
    eventApi
      .get(eventId)
      .then(setEvent)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  useEffect(load, [eventId])

  const isOrganizer = event && (event.createdByUserId === user?.id || user?.role === 'ADMIN')

  useEffect(() => {
    if (isOrganizer) {
      eventApi
        .listAttendees(eventId, { size: 100 })
        .then((data) => setAttendees(data.content || []))
        .catch(() => {})
    }
  }, [isOrganizer, eventId])

  const handleRegister = async () => {
    setIsBusy(true)
    setError(null)
    try {
      await eventApi.register(eventId)
      toast.success("You're registered for this event!")
      load()
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsBusy(false)
    }
  }

  const handleCancelRegistration = async () => {
    if (!window.confirm('Are you sure you want to cancel your event registration?')) return
    setIsBusy(true)
    setError(null)
    try {
      await eventApi.cancelRegistration(eventId)
      toast.info('Registration cancelled')
      load()
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsBusy(false)
    }
  }

  const handleCancelEvent = async () => {
    if (!window.confirm('Are you sure you want to cancel this entire event?')) return
    try {
      await eventApi.cancel(eventId)
      toast.info('Event cancelled')
      navigate('/events')
    } catch (err) {
      toast.error(extractErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="h-64 animate-pulse rounded-3xl bg-surface-alt" />
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-bg py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-md text-center">
          <Card variant="default" padding="lg">
            <span className="text-3xl block mb-2">📅</span>
            <h1 className="text-lg font-bold text-text font-serif">Event Not Found</h1>
            <p className="mt-1 text-xs text-text-muted">{error || 'This event may have been removed.'}</p>
            <Button as={Link} to="/events" size="sm" className="mt-4">
              Return to Events
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  const isPast = new Date(event.dateTime) < new Date()
  const isFull = event.capacity != null && event.registeredCount >= event.capacity

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Navigation */}
        <div className="mb-4">
          <Link
            to="/events"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            ← Back to Events
          </Link>
        </div>

        {event.status === 'CANCELLED' && (
          <div className="mb-6 rounded-2xl bg-error-light p-4 text-xs font-bold text-error border border-error/20 flex items-center gap-2">
            <span>⚠</span>
            <span>This event has been cancelled by the host.</span>
          </div>
        )}

        {/* Main Event Card */}
        <Card variant="default" padding="lg" className="border-border shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border/80">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge variant={event.online ? 'accent' : 'secondary'} size="sm">
                  {event.online ? '🌐 Online Webinar' : '📍 Campus / Offline'}
                </Badge>
                {event.registeredByMe && (
                  <Badge variant="success" size="sm" dot>
                    You are Registered
                  </Badge>
                )}
                {isPast && (
                  <Badge variant="default" size="sm">
                    Past Event
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-text font-serif leading-tight">
                {event.title}
              </h1>

              <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-xs text-text-muted">
                <div className="flex items-center gap-1.5">
                  <span>📅</span>
                  <span className="font-semibold text-text">{formatDateTime(event.dateTime)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>👤</span>
                  <span>Hosted by <span className="font-semibold text-text">{event.createdByFullName}</span></span>
                </div>
              </div>
            </div>

            {/* Registration Action */}
            {event.status !== 'CANCELLED' && !isPast && (
              <div className="flex flex-col items-center sm:items-end gap-2 shrink-0">
                {event.registeredByMe ? (
                  <Button
                    variant="outline"
                    size="md"
                    loading={isBusy}
                    disabled={isBusy}
                    onClick={handleCancelRegistration}
                  >
                    Cancel Registration
                  </Button>
                ) : (
                  <Button
                    size="md"
                    loading={isBusy}
                    disabled={isBusy || isFull}
                    onClick={handleRegister}
                  >
                    {isFull ? 'Event is Full' : 'Register for Event →'}
                  </Button>
                )}
                <span className="text-[11px] text-text-subtle">
                  {event.registeredCount || 0}
                  {event.capacity ? ` / ${event.capacity}` : ''} registered
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="py-6 border-b border-border/80">
            <h2 className="text-sm font-bold text-text font-serif uppercase tracking-wider mb-2">
              Event Details &amp; Agenda
            </h2>
            <p className="whitespace-pre-wrap leading-relaxed text-sm text-text">
              {event.description}
            </p>
          </div>

          {/* Location & Access Details */}
          <div className="pt-6 grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-surface-alt/60 border border-border-subtle">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted block mb-1">
                Location Details
              </span>
              <p className="text-sm font-semibold text-text">
                {event.online ? '🌐 Virtual Video Conference' : `📍 ${event.location || 'Gujarat Vidyapith Campus'}`}
              </p>
              {event.online && (
                <p className="text-xs text-text-muted mt-1">
                  The access link is active for registered participants.
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-surface-alt/60 border border-border-subtle">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted block mb-1">
                Attendance &amp; Capacity
              </span>
              <p className="text-sm font-semibold text-text">
                {event.registeredCount || 0} Registered Attendees
              </p>
              {event.capacity && (
                <p className="text-xs text-text-muted mt-1">
                  Limited to {event.capacity} total participants.
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Organizer Controls & Attendee List */}
        {isOrganizer && (
          <div className="mt-8 rounded-3xl border border-border/80 bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-border/80">
              <div>
                <h2 className="text-base font-bold text-text font-serif">
                  Organizer Console &amp; Attendees
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  You are managing this event.
                </p>
              </div>

              {event.status !== 'CANCELLED' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelEvent}
                  className="text-error hover:bg-error-light"
                >
                  Cancel Event
                </Button>
              )}
            </div>

            <div className="mt-4">
              {attendees === null ? (
                <p className="text-xs text-text-muted py-4">Loading attendee list...</p>
              ) : attendees.length === 0 ? (
                <p className="text-xs text-text-muted py-4">No attendees have registered yet.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {attendees.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-surface-alt/50 border border-border-subtle"
                    >
                      <Avatar name={a.userFullName} size="sm" />
                      <div>
                        <p className="font-bold text-xs text-text">{a.userFullName}</p>
                        <p className="text-[10px] text-text-subtle">
                          Registered {new Date(a.registeredAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
