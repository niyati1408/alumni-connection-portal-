import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { notificationApi } from '../api/notificationApi'
import { useToast } from '../context/ToastContext'

function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifications, setNotifications] = useState(null)
  const containerRef = useRef(null)
  const navigate = useNavigate()
  const toast = useToast()

  const refreshUnreadCount = () => {
    notificationApi
      .unreadCount()
      .then((data) => setUnreadCount(data.unreadCount || 0))
      .catch(() => {})
  }

  useEffect(() => {
    refreshUnreadCount()
    const interval = setInterval(refreshUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleEscape = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const toggleOpen = () => {
    const next = !open
    setOpen(next)
    if (next) {
      notificationApi
        .list({ size: 12 })
        .then((data) => setNotifications(data.content || []))
        .catch(() => setNotifications([]))
    }
  }

  const handleItemClick = async (n) => {
    if (!n.read) {
      await notificationApi.markRead(n.id).catch(() => {})
      setNotifications((prev) =>
        prev ? prev.map((item) => (item.id === n.id ? { ...item, read: true } : item)) : null
      )
      refreshUnreadCount()
    }
    setOpen(false)
    if (n.linkUrl) navigate(n.linkUrl)
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllRead()
      setNotifications((prev) => prev?.map((n) => ({ ...n, read: true })) ?? null)
      setUnreadCount(0)
      toast.success('All notifications marked as read')
    } catch {
      toast.error('Failed to mark notifications as read')
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={toggleOpen}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl text-text-muted hover:bg-surface-alt hover:text-text transition-colors cursor-pointer"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor">
          <path
            d="M12 3a6 6 0 00-6 6v3.5L4 16v1h16v-1l-2-3.5V9a6 6 0 00-6-6z"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M9.5 19a2.5 2.5 0 005 0" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-surface shadow-2xl py-2 animate-scaleUp">
          <div className="flex items-center justify-between border-b border-border/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="font-bold text-sm text-text font-serif">Notifications</p>
              {unreadCount > 0 && (
                <span className="rounded-full bg-primary-subtle px-2 py-0.5 text-[11px] font-bold text-primary">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-[22rem] overflow-y-auto">
            {notifications === null ? (
              <div className="flex flex-col gap-2 p-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-12 animate-pulse rounded-xl bg-surface-alt" />
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center text-xs text-text-muted">
                <span className="text-2xl block mb-2">🔔</span>
                <p className="font-medium text-text">No notifications yet</p>
                <p className="mt-0.5 text-[11px] text-text-subtle">
                  We'll let you know when connections or event updates arrive.
                </p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-border/60">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleItemClick(n)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer hover:bg-surface-alt ${
                      !n.read ? 'bg-primary-subtle/30' : ''
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        !n.read ? 'bg-primary' : 'bg-transparent'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-text leading-relaxed">{n.message}</p>
                      <p className="mt-1 text-[10px] text-text-subtle">{timeAgo(n.createdAt)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border/80 px-4 py-2 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                navigate('/notifications/preferences')
              }}
              className="text-xs font-semibold text-text-muted hover:text-primary transition-colors cursor-pointer"
            >
              ⚙️ Manage notification preferences
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
