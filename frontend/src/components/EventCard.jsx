import { Link } from 'react-router-dom'
import Badge from './ui/Badge'
import Button from './ui/Button'

function formatEventDate(iso) {
  const d = new Date(iso)
  return {
    month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    day: d.getDate(),
    weekday: d.toLocaleString('en-US', { weekday: 'short' }),
    time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }
}

export default function EventCard({ event, onRegisterClick }) {
  const dateInfo = formatEventDate(event.dateTime)
  const isPast = new Date(event.dateTime) < new Date()
  const isFull = event.capacity != null && event.registeredCount >= event.capacity

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-surface p-5 card-warm-shadow card-hover-effect">
      <div>
        {/* Date Stamp & Event Type Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center justify-center rounded-xl bg-primary-subtle border border-primary/20 px-3 py-1.5 text-center min-w-[52px]">
              <span className="text-[10px] font-bold text-primary tracking-wider">{dateInfo.month}</span>
              <span className="text-lg font-extrabold text-primary font-serif leading-none mt-0.5">{dateInfo.day}</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-muted">{dateInfo.weekday} at {dateInfo.time}</p>
              <Badge variant={event.online ? 'accent' : 'secondary'} size="sm" className="mt-1">
                {event.online ? '🌐 Online Webinar' : '📍 Campus / Offline'}
              </Badge>
            </div>
          </div>

          {event.registeredByMe && (
            <Badge variant="success" size="sm" dot>
              Registered
            </Badge>
          )}
        </div>

        {/* Title & Description */}
        <div className="mt-3.5">
          <Link
            to={`/events/${event.id}`}
            className="font-bold text-base text-text hover:text-primary transition-colors line-clamp-2"
          >
            {event.title}
          </Link>
          <p className="mt-1.5 text-xs text-text-muted line-clamp-2 leading-relaxed">
            {event.description}
          </p>
        </div>

        {/* Location & Host info */}
        <div className="mt-3 flex flex-col gap-1 text-[11px] text-text-subtle">
          <p className="truncate">
            👤 Hosted by <span className="font-medium text-text">{event.createdByFullName}</span>
          </p>
          <p className="truncate">
            {event.online ? '🔗 Virtual meeting link provided upon registration' : `🏢 ${event.location || 'Campus venue TBA'}`}
          </p>
        </div>
      </div>

      {/* Footer Info & Action */}
      <div className="mt-4 pt-3.5 border-t border-border/60 flex items-center justify-between gap-2">
        <div className="text-xs text-text-muted">
          <span className="font-bold text-text">{event.registeredCount || 0}</span>
          {event.capacity ? ` / ${event.capacity}` : ''} attendees
          {isFull && <span className="text-error font-medium ml-1">(Full)</span>}
        </div>

        <Button
          as={Link}
          to={`/events/${event.id}`}
          size="sm"
          variant={event.registeredByMe ? 'subtle' : 'primary'}
        >
          {event.registeredByMe ? 'View Details' : isPast ? 'View Event' : 'Details & Register'}
        </Button>
      </div>
    </div>
  )
}
