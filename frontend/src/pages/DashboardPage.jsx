import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { alumniApi } from '../api/alumniApi'
import { connectionApi } from '../api/connectionApi'
import { eventApi } from '../api/eventApi'
import { communityApi } from '../api/communityApi'
import { chatApi } from '../api/chatApi'
import StatsCard from '../components/ui/StatsCard'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import AlumniCard from '../components/AlumniCard'
import EventCard from '../components/EventCard'
import PostCard from '../components/PostCard'
import ProfileCompletionWidget from '../components/ProfileCompletionWidget'

function getGreeting(name) {
  const hour = new Date().getHours()
  const timeOfDay = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return `${timeOfDay}, ${name?.split(' ')[0] || 'Friend'} 👋`
}

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const isAlumni = user?.role === 'ALUMNI'
  const isAdmin = user?.role === 'ADMIN'

  // Dashboard state
  const [connectionsCount, setConnectionsCount] = useState(0)
  const [pendingRequests, setPendingRequests] = useState([])
  const [unreadChatCount, setUnreadChatCount] = useState(0)
  const [upcomingEvents, setUpcomingEvents] = useState([])
  const [recommendedAlumni, setRecommendedAlumni] = useState([])
  const [recentPosts, setRecentPosts] = useState([])
  const [recentDiscussions, setRecentDiscussions] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const loadDashboardData = async (initial = false) => {
    if (initial) {
      setIsLoading(true)
    }
    try {
      const [
        connectionsRes,
        receivedRequestsRes,
        conversationsRes,
        eventsRes,
        alumniRes,
        postsRes,
        discussionsRes,
      ] = await Promise.allSettled([
        connectionApi.listConnections({ size: 1 }),
        connectionApi.listReceived('PENDING', { size: 5 }),
        chatApi.listConversations({ size: 10 }),
        eventApi.list({ when: 'upcoming', size: 3 }),
        alumniApi.searchDirectory({ size: 4 }),
        communityApi.listFeed({ size: 3 }),
        communityApi.listThreads({ size: 4 }),
      ])

      if (connectionsRes.status === 'fulfilled') {
        setConnectionsCount(connectionsRes.value.totalElements || 0)
      }
      if (receivedRequestsRes.status === 'fulfilled') {
        setPendingRequests(receivedRequestsRes.value.content || [])
      }
      if (conversationsRes.status === 'fulfilled') {
        const unread = (conversationsRes.value.content || []).reduce(
          (acc, c) => acc + (c.unreadCount || 0),
          0
        )
        setUnreadChatCount(unread)
      }
      if (eventsRes.status === 'fulfilled') {
        setUpcomingEvents(eventsRes.value.content || [])
      }
      if (alumniRes.status === 'fulfilled') {
        // filter out self from alumni recommendation
        const list = (alumniRes.value.content || []).filter((a) => a.userId !== user?.id)
        setRecommendedAlumni(list.slice(0, 3))
      }
      if (postsRes.status === 'fulfilled') {
        setRecentPosts(postsRes.value.content || [])
      }
      if (discussionsRes.status === 'fulfilled') {
        setRecentDiscussions(discussionsRes.value.content || [])
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) {
      loadDashboardData(true)
    }
  }, [user?.id, user?.role])

  const greeting = getGreeting(user?.fullName)

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-8 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <Badge variant={isAlumni ? 'alumni' : isAdmin ? 'admin' : 'student'} size="sm">
                {isAlumni ? '🏛️ Alumni Member' : isAdmin ? '🛡️ Administrator' : '🎓 Vidyapith Student'}
              </Badge>
              {isAlumni && profile?.verified && (
                <Badge variant="verified" size="sm">Verified Alumnus</Badge>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary font-serif">
              {greeting}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              {isAlumni
                ? "Here's the latest pulse from the Gujarat Vidyapith community & students seeking guidance."
                : "Here's what's happening in your Vidyapith academic & career network today."}
            </p>
          </div>

          {/* Top Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button as={Link} to="/alumni" variant="outline" size="sm">
              Explore Directory
            </Button>
            <Button as={Link} to="/events" variant="outline" size="sm">
              Browse Events
            </Button>
            {isAlumni ? (
              <Button as={Link} to="/feed" variant="primary" size="sm">
                + Post Career Update
              </Button>
            ) : (
              <Button as={Link} to="/mentorship" variant="primary" size="sm">
                🤝 Find a Mentor
              </Button>
            )}
          </div>
        </div>

        {/* Verification Alert for unverified Alumni */}
        {isAlumni && profile && !profile.verified && (
          <div className="mt-6 rounded-2xl bg-amber-50/80 border border-amber-200/80 p-4 sm:p-5 flex items-start gap-3.5 text-xs sm:text-sm text-amber-900">
            <span className="text-xl shrink-0">⏳</span>
            <div className="flex-1">
              <p className="font-bold">Profile Verification in Progress</p>
              <p className="mt-0.5 text-xs text-amber-800 leading-relaxed">
                Your alumni profile is pending verification by the Gujarat Vidyapith administration. Once verified, you will receive the official Verified Alumnus badge.
              </p>
            </div>
          </div>
        )}

        {/* Stats Strip */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <StatsCard
            label="Connections"
            value={connectionsCount}
            subtext="Active network ties"
            icon="👥"
            variant="primary"
            onClick={() => {}}
          />
          <StatsCard
            label="Pending Requests"
            value={pendingRequests.length}
            subtext={pendingRequests.length > 0 ? 'Awaiting your response' : 'All caught up'}
            icon="📬"
            variant={pendingRequests.length > 0 ? 'accent' : 'default'}
          />
          <StatsCard
            label="Unread Messages"
            value={unreadChatCount}
            subtext="Direct conversations"
            icon="💬"
          />
          <StatsCard
            label="Upcoming Events"
            value={upcomingEvents.length}
            subtext="Webinars & meets"
            icon="📅"
          />
        </div>

        {/* Main Grid: Left Column & Right Sidebar */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2 Cols) */}
          <div className="lg:col-span-2 flex flex-col gap-10">
            {/* Pending Requests Banner (if any) */}
            {pendingRequests.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🔔</span>
                    <h2 className="text-lg font-bold text-text font-serif">
                      Connection Requests ({pendingRequests.length})
                    </h2>
                  </div>
                  <Link to="/connections" className="text-xs font-semibold text-primary hover:underline">
                    View All →
                  </Link>
                </div>

                <div className="flex flex-col gap-3">
                  {pendingRequests.slice(0, 2).map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-2xl border border-border/80 bg-surface shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-text">
                            {req.requesterRole === 'STUDENT' ? '🎓 Student' : '🏛️ Alumnus'} #{req.requesterId}
                          </span>
                          <Badge variant={req.requesterRole === 'STUDENT' ? 'student' : 'alumni'} size="sm">
                            {req.requesterRole}
                          </Badge>
                        </div>
                        {req.message && (
                          <p className="mt-1 text-xs italic text-text-muted">"{req.message}"</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          as={Link}
                          to="/connections"
                          size="sm"
                          variant="primary"
                        >
                          Review Request
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Alumni / Mentors Section */}
            {!isAlumni && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-text font-serif">
                      Recommended Mentors &amp; Alumni
                    </h2>
                    <p className="text-xs text-text-muted mt-0.5">
                      Vidyapith graduates who can help guide your academic &amp; career journey
                    </p>
                  </div>
                  <Link to="/alumni" className="text-xs font-semibold text-primary hover:underline">
                    Explore Directory →
                  </Link>
                </div>

                {isLoading ? (
                  <div className="grid sm:grid-cols-3 gap-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface-alt" />
                    ))}
                  </div>
                ) : recommendedAlumni.length > 0 ? (
                  <div className="grid sm:grid-cols-3 gap-4">
                    {recommendedAlumni.map((alumnus) => (
                      <AlumniCard key={alumnus.userId} alumnus={alumnus} onStatusChange={() => loadDashboardData(false)} />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-text-muted py-6 text-center">
                    No alumni recommendations found at the moment.
                  </p>
                )}
              </div>
            )}

            {/* Upcoming Events Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-text font-serif">
                    Upcoming Events &amp; Webinars
                  </h2>
                  <p className="text-xs text-text-muted mt-0.5">
                    Connect with fellow students and alumni across campuses
                  </p>
                </div>
                <Link to="/events" className="text-xs font-semibold text-primary hover:underline">
                  All Events →
                </Link>
              </div>

              {isLoading ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface-alt" />
                  ))}
                </div>
              ) : upcomingEvents.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {upcomingEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              ) : (
                <Card variant="subtle" padding="md" className="text-center py-8">
                  <p className="text-xs text-text-muted">No upcoming events right now.</p>
                  {isAlumni && (
                    <Button as={Link} to="/events" size="sm" variant="outline" className="mt-3">
                      + Host an Event
                    </Button>
                  )}
                </Card>
              )}
            </div>

            {/* Recent Community Feed / Discussions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-text font-serif">
                    Recent Community Insights
                  </h2>
                  <p className="text-xs text-text-muted mt-0.5">
                    Articles, experiences, and questions from the Vidyapith network
                  </p>
                </div>
                <Link to="/feed" className="text-xs font-semibold text-primary hover:underline">
                  View Feed →
                </Link>
              </div>

              {isLoading ? (
                <div className="flex flex-col gap-3">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface-alt" />
                  ))}
                </div>
              ) : recentPosts.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {recentPosts.slice(0, 2).map((post) => (
                    <PostCard key={post.id} post={post} onChange={() => loadDashboardData(false)} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted py-4 text-center">
                  No community posts yet.
                </p>
              )}
            </div>
          </div>

          {/* Right Sidebar (1 Col) */}
          <div className="flex flex-col gap-6">
            {/* Profile Completion Widget */}
            <ProfileCompletionWidget />

            {/* Quick Vidyapith Navigation & Resources */}
            <Card variant="default" padding="md">
              <h3 className="text-sm font-bold text-text font-serif mb-3">
                Quick Shortcuts
              </h3>
              <div className="flex flex-col gap-2">
                <Link
                  to="/mentorship"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-xs font-semibold text-text transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span>🤝</span> Mentorship Hub
                  </span>
                  <span className="text-text-subtle">→</span>
                </Link>
                <Link
                  to="/community/discussions"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-xs font-semibold text-text transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span>💬</span> Discussion Forums
                  </span>
                  <span className="text-text-subtle">→</span>
                </Link>
                <Link
                  to="/opportunities"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-xs font-semibold text-text transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span>🚀</span> Career Opportunities
                  </span>
                  <span className="text-text-subtle">→</span>
                </Link>
                <Link
                  to="/about"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-alt text-xs font-semibold text-text transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span>🏛️</span> About Vidyapith
                  </span>
                  <span className="text-text-subtle">→</span>
                </Link>
              </div>
            </Card>

            {/* Trending Discussions Widget */}
            {recentDiscussions.length > 0 && (
              <Card variant="default" padding="md">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-text font-serif">
                    Discussions
                  </h3>
                  <Link to="/community/discussions" className="text-xs font-semibold text-primary hover:underline">
                    View all
                  </Link>
                </div>
                <div className="flex flex-col divide-y divide-border/60">
                  {recentDiscussions.slice(0, 3).map((disc) => (
                    <Link
                      key={disc.id}
                      to={`/community/discussions/${disc.id}`}
                      className="py-2.5 group block"
                    >
                      <p className="text-xs font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
                        {disc.title}
                      </p>
                      <p className="text-[11px] text-text-subtle mt-0.5">
                        {disc.category && <span className="font-semibold text-accent-dark mr-1.5">{disc.category} ·</span>}
                        {disc.replyCount || 0} replies
                      </p>
                    </Link>
                  ))}
                </div>
              </Card>
            )}

            {/* Vidyapith Campus Note */}
            <div className="rounded-2xl bg-surface-alt/70 border border-border/80 p-4 text-xs text-text-muted leading-relaxed">
              <span className="font-bold text-text block mb-1">Gujarat Vidyapith Motto</span>
              "સા વિદ્યા યા વિમુક્તયે" — That is knowledge which liberates. Fostering education, self-reliance, and fellowship.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
