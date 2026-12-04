import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { notificationApi } from '../api/notificationApi'
import { extractErrorMessage } from '../api/client'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'

export default function NotificationPreferencesPage() {
  const [prefs, setPrefs] = useState(null)
  const [error, setError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    notificationApi
      .getPreferences()
      .then(setPrefs)
      .catch((err) => setError(extractErrorMessage(err)))
  }, [])

  const toggle = (field) => setPrefs((p) => ({ ...p, [field]: !p[field] }))

  const handleSave = async () => {
    setIsSaving(true)
    setError(null)
    try {
      const updated = await notificationApi.updatePreferences(prefs)
      setPrefs(updated)
      toast.success('Notification preferences saved!')
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsSaving(false)
    }
  }

  if (!prefs) {
    return (
      <div className="min-h-screen bg-bg py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-xl">
          <div className="h-44 animate-pulse rounded-3xl bg-surface-alt" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4">
          <Link
            to="/dashboard"
            className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="pb-6 border-b border-border/80 mb-6">
          <Badge variant="primary" size="sm" className="mb-1.5">Settings &amp; Email</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
            Email Notification Preferences
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-text-muted">
            Choose which network updates you want delivered to your email inbox.
          </p>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-4 divide-y divide-border/60">
            {/* Connection Updates */}
            <div className="flex items-center justify-between gap-4 pt-2">
              <div>
                <p className="text-sm font-bold text-text">Connection Requests &amp; Acceptances</p>
                <p className="text-xs text-text-muted mt-0.5">
                  Receive an email notification when a student or alumnus sends or accepts a connection request.
                </p>
              </div>
              <input
                type="checkbox"
                checked={prefs.emailConnectionUpdates}
                onChange={() => toggle('emailConnectionUpdates')}
                className="h-5 w-5 rounded border-border accent-primary cursor-pointer shrink-0"
              />
            </div>

            {/* Event Reminders */}
            <div className="flex items-center justify-between gap-4 pt-4">
              <div>
                <p className="text-sm font-bold text-text">Event Reminders &amp; Updates</p>
                <p className="text-xs text-text-muted mt-0.5">
                  Receive email reminders prior to scheduled webinars, workshops, and campus meetups.
                </p>
              </div>
              <input
                type="checkbox"
                checked={prefs.emailEventReminders}
                onChange={() => toggle('emailEventReminders')}
                className="h-5 w-5 rounded border-border accent-primary cursor-pointer shrink-0"
              />
            </div>
          </div>

          <div className="rounded-xl bg-surface-alt/60 p-3.5 border border-border-subtle text-xs text-text-muted leading-relaxed">
            <span className="font-bold text-text block mb-0.5">Security Notice</span>
            Essential security emails (such as email verification, password reset links, and account status alerts) are always delivered for security purposes.
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-error-light p-3 text-xs text-error border border-error/20">
              {error}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <Button onClick={handleSave} loading={isSaving} disabled={isSaving}>
              Save Preferences
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
