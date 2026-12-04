import { useEffect, useState } from 'react'
import { eventApi } from '../api/eventApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import EventCard from '../components/EventCard'
import Button from '../components/ui/Button'
import FormField from '../components/ui/FormField'
import Tabs from '../components/ui/Tabs'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'
import Badge from '../components/ui/Badge'

const TABS = [
  { id: 'upcoming', label: 'Upcoming Events', icon: '📅' },
  { id: 'past', label: 'Past Events', icon: '🏛️' },
  { id: 'mine', label: 'My Registered Events', icon: '🎟️' },
]

const EMPTY_FORM = {
  title: '',
  description: '',
  dateTime: '',
  location: '',
  online: false,
  capacity: '',
}

export default function EventsPage() {
  const { user } = useAuth()
  const canCreate = user?.role === 'ALUMNI' || user?.role === 'ADMIN'
  const toast = useToast()

  const [tab, setTab] = useState('upcoming')
  const [events, setEvents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const load = () => {
    setIsLoading(true)
    setError(null)
    const request = tab === 'mine' ? eventApi.listMine({ size: 30 }) : eventApi.list({ when: tab, size: 30 })
    request
      .then((data) => setEvents(data.content || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  useEffect(load, [tab])

  const update = (field) => (e) =>
    setForm((f) => ({
      ...f,
      [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }))

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.dateTime) return
    setIsSubmitting(true)
    setError(null)
    try {
      await eventApi.create({
        title: form.title.trim(),
        description: form.description.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        location: form.location.trim() || null,
        online: form.online,
        capacity: form.capacity ? Number(form.capacity) : null,
      })
      setForm(EMPTY_FORM)
      setShowModal(false)
      toast.success('Event created and published!')
      setTab('upcoming')
      load()
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="primary" size="sm">Campus &amp; Alumni Meets</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Events &amp; Workshops
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Connect with the Vidyapith network through online webinars, department seminars, and regional meets.
            </p>
          </div>

          {canCreate && (
            <Button size="sm" onClick={() => setShowModal(true)}>
              + Host an Event
            </Button>
          )}
        </div>

        {/* Tab Selection */}
        <div className="mt-6 flex justify-center sm:justify-start">
          <Tabs tabs={TABS} activeTab={tab} onChange={setTab} variant="pills" />
        </div>

        {error && (
          <div role="alert" className="mt-6 rounded-xl bg-error-light p-3.5 text-xs text-error border border-error/20">
            {error}
          </div>
        )}

        {/* Events Grid */}
        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-56 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <EmptyState
              icon="📅"
              title={
                tab === 'mine'
                  ? "You haven't registered for any events yet"
                  : tab === 'past'
                  ? 'No past events found'
                  : 'No upcoming events scheduled right now'
              }
              description={
                tab === 'mine'
                  ? 'Browse upcoming webinars, seminars, and alumni workshops to register.'
                  : canCreate
                  ? 'As an alumnus, you can organize a webinar or workshop for students and peers.'
                  : 'Check back soon for new webinars and Vidyapith campus events.'
              }
              actionLabel={tab === 'mine' ? 'Explore Upcoming Events' : canCreate ? 'Host an Event' : undefined}
              onAction={() => {
                if (tab === 'mine') setTab('upcoming')
                else if (canCreate) setShowModal(true)
              }}
              className="mt-6"
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Event Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Host a Vidyapith Event / Webinar"
          description="Publish an event for Gujarat Vidyapith students and alumni."
        >
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <FormField
              label="Event Title"
              value={form.title}
              onChange={update('title')}
              placeholder="e.g. Masterclass on AI in Rural Development"
              required
            />

            <FormField
              label="Detailed Description"
              as="textarea"
              rows={3}
              value={form.description}
              onChange={update('description')}
              placeholder="Outline what attendees will learn, speakers, and schedule..."
              required
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <FormField
                label="Date &amp; Time"
                type="datetime-local"
                value={form.dateTime}
                onChange={update('dateTime')}
                required
              />

              <FormField
                label="Max Capacity (optional)"
                type="number"
                min="1"
                value={form.capacity}
                onChange={update('capacity')}
                placeholder="e.g. 100"
              />
            </div>

            <FormField
              label="Location / Meeting URL"
              value={form.location}
              onChange={update('location')}
              disabled={form.online}
              placeholder={form.online ? 'Virtual meeting link provided' : 'e.g. Ahmedabad Campus Seminar Hall'}
            />

            <label className="flex items-center gap-2 text-xs font-semibold text-text cursor-pointer">
              <input
                type="checkbox"
                checked={form.online}
                onChange={update('online')}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <span>This is an online webinar / virtual event</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-border/80">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                loading={isSubmitting}
                disabled={isSubmitting || !form.title.trim() || !form.dateTime}
              >
                Publish Event
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
