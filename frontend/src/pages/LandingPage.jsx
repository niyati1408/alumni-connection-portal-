import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import { useAuth } from '../context/AuthContext'
import { publicApi } from '../api/publicApi'

const STAT_DEFINITIONS = [
  { key: 'totalAlumni', label: 'Alumni Network', subtext: 'Across disciplines & industries' },
  { key: 'activeStudents', label: 'Active Students', subtext: 'Connecting across batches' },
  { key: 'totalMentors', label: 'Mentors & Guides', subtext: 'Offering career & resume guidance' },
  { key: 'totalEvents', label: 'Events & Workshops', subtext: 'Campus, regional & online' },
]

const PILLARS = [
  {
    icon: '🏛️',
    title: 'Verified Vidyapith Directory',
    description:
      'Search and connect with alumni across departments, batch years, designations, companies, and skills with verified credentials.',
  },
  {
    icon: '🤝',
    title: '1-on-1 Mentorship & Guidance',
    description:
      'Request direct resume reviews, career roadmaps, and interview preparation from experienced seniors in top organizations.',
  },
  {
    icon: '💬',
    title: 'Real-Time Networking & Chat',
    description:
      'Build meaningful 1:1 professional connections, ask questions, and message connected alumni and students directly.',
  },
  {
    icon: '📰',
    title: 'Vibrant Community Feed',
    description:
      'Read career insights, milestone updates, industry trends, and participate in lively discussions across key topic categories.',
  },
  {
    icon: '📅',
    title: 'Campus & Regional Events',
    description:
      'Register for webinars, seminars, annual alumni meets, and skill workshops organized by Vidyapith departments and alumni.',
  },
  {
    icon: '🚀',
    title: 'Career & Referral Opportunities',
    description:
      'Discover internships, openings, and referral opportunities shared directly by alumni in leading industries.',
  },
]

const HERITAGE_VALUES = [
  {
    title: 'Rooted in 1920 Heritage',
    description: 'Founded during the Non-Cooperation Movement, Gujarat Vidyapith embodies self-reliance, character, and lifelong service.',
  },
  {
    title: 'Intergenerational Bonds',
    description: 'Bridging senior leaders with current students to preserve the distinctive ethos and warmth of Gujarat Vidyapith.',
  },
  {
    title: 'Service & Excellence',
    description: 'A dedicated alumni network committed to mutual growth, social responsibility, and professional leadership.',
  },
]

export default function LandingPage() {
  const { isAuthenticated } = useAuth()
  const [stats, setStats] = useState(null)
  const [isLoadingStats, setIsLoadingStats] = useState(true)
  const [statsError, setStatsError] = useState(false)
  const latestRequestIdRef = useRef(0)
  const abortControllerRef = useRef(null)

  const loadStatistics = useCallback(async ({ showLoading = false } = {}) => {
    abortControllerRef.current?.abort()
    const requestId = ++latestRequestIdRef.current

    if (showLoading) {
      setIsLoadingStats(true)
    }
    setStatsError(false)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const data = await publicApi.getStatistics({ signal: controller.signal })
      if (requestId !== latestRequestIdRef.current) return
      setStats({
        totalAlumni: Number(data?.totalAlumni ?? 0),
        activeStudents: Number(data?.activeStudents ?? 0),
        totalMentors: Number(data?.totalMentors ?? 0),
        totalEvents: Number(data?.totalEvents ?? 0),
      })
    } catch (err) {
      if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED' && requestId === latestRequestIdRef.current) {
        setStatsError(true)
      }
    } finally {
      if (requestId === latestRequestIdRef.current) {
        setIsLoadingStats(false)
      }
    }
  }, [])

  useEffect(() => {
    loadStatistics({ showLoading: true })

    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') {
        loadStatistics({ showLoading: false })
      }
    }

    const handleFocus = () => loadStatistics({ showLoading: false })
    const handlePageShow = (event) => {
      if (event.persisted) {
        loadStatistics({ showLoading: false })
      }
    }

    window.addEventListener('focus', handleFocus)
    window.addEventListener('pageshow', handlePageShow)
    document.addEventListener('visibilitychange', refreshIfVisible)

    return () => {
      abortControllerRef.current?.abort()
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('pageshow', handlePageShow)
      document.removeEventListener('visibilitychange', refreshIfVisible)
    }
  }, [loadStatistics])

  return (
    <div className="flex flex-col min-h-screen bg-bg">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/80 bg-heritage-pattern bg-radial-glow py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-1.5 border border-border shadow-xs mb-6">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest text-primary font-sans">
                Gujarat Vidyapith • Alumni Network
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-primary font-serif leading-[1.15]">
              Where the Vidyapith journey continues.
            </h1>

            {/* Supporting Copy */}
            <p className="mt-6 text-base sm:text-lg text-text-muted leading-relaxed font-sans max-w-2xl">
              Connect with students and alumni, discover mentors, share opportunities, and stay part of a lifelong community rooted in the values of Gujarat Vidyapith.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
              {isAuthenticated ? (
                <Button as={Link} to="/dashboard" size="lg" className="w-full sm:w-auto shadow-md">
                  Go to Your Dashboard →
                </Button>
              ) : (
                <>
                  <Button as={Link} to="/register" size="lg" className="w-full sm:w-auto shadow-md">
                    Explore the Network
                  </Button>
                  <Button as={Link} to="/login" variant="outline" size="lg" className="w-full sm:w-auto bg-surface">
                    Sign In to Alumora
                  </Button>
                </>
              )}
            </div>

            {/* Subtle Vidyapith Tagline */}
            <div className="mt-8 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-subtle">
              <span>Connect</span>
              <span>•</span>
              <span>Grow</span>
              <span>•</span>
              <span>Give Back</span>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Strip */}
      <section className="border-b border-border/80 bg-surface py-10 shadow-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-border/60">
            {STAT_DEFINITIONS.map((stat, i) => (
              <div key={stat.key} className={`text-center ${i > 0 ? 'pt-4 sm:pt-0' : ''}`}>
                <p className="text-3xl sm:text-4xl font-extrabold text-primary font-serif tracking-tight">
                  {stats ? (
                    stats[stat.key]
                  ) : isLoadingStats ? (
                    <span
                      className="inline-block h-9 sm:h-10 w-16 animate-pulse rounded-lg bg-surface-alt align-middle"
                      aria-label={`Loading ${stat.label}`}
                    />
                  ) : (
                    '—'
                  )}
                </p>
                <p className="mt-1 text-sm font-bold text-text">{stat.label}</p>
                <p className="mt-0.5 text-xs text-text-muted">{stat.subtext}</p>
              </div>
            ))}
          </div>
          {statsError && !stats && (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-text-muted">
              <span>Live statistics are temporarily unavailable.</span>
              <button
                type="button"
                onClick={() => loadStatistics({ showLoading: true })}
                className="font-semibold text-primary hover:underline cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Platform Pillars & Features */}
      <section className="py-16 sm:py-24 border-y border-border/80 bg-surface-alt/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge variant="accent" size="md">Platform Features</Badge>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-text font-serif">
              Everything you need to connect &amp; flourish
            </h2>
            <p className="mt-3 text-sm sm:text-base text-text-muted">
              Modern professional networking tools tailored specifically for the Gujarat Vidyapith ecosystem.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PILLARS.map((pillar) => (
              <Card
                key={pillar.title}
                variant="default"
                padding="md"
                className="flex flex-col justify-start card-hover-effect"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-alt text-2xl text-primary mb-4 shadow-2xs">
                  {pillar.icon}
                </div>
                <h3 className="text-base font-bold text-text font-serif">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-text-muted leading-relaxed">
                  {pillar.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Heritage & Values Story Section */}
      <section className="py-16 sm:py-20 bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-8 sm:p-12 lg:p-16 text-white shadow-xl relative overflow-hidden">
            {/* Background Accent glow */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-accent/20 blur-3xl" />

            <div className="relative z-10 max-w-3xl">
              <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-widest text-white mb-4">
                Our Ethos
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-serif leading-tight">
                "Education for life, through life."
              </h2>
              <p className="mt-4 text-sm sm:text-base text-white/90 leading-relaxed">
                Founded by Mahatma Gandhi in 1920, Gujarat Vidyapith has nurtured generations of thinkers, changemakers, and leaders committed to truth, service, and dignity of labor. Alumora is the digital extension of this living legacy — preserving our shared heritage while opening doors for tomorrow.
              </p>

              <div className="mt-8 grid sm:grid-cols-3 gap-6 pt-6 border-t border-white/20">
                {HERITAGE_VALUES.map((item) => (
                  <div key={item.title}>
                    <h3 className="font-bold text-sm text-accent-light font-serif">{item.title}</h3>
                    <p className="mt-1 text-xs text-white/80 leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-16 sm:py-20 text-center bg-bg">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-primary font-serif">
            Ready to reconnect with Vidyapith?
          </h2>
          <p className="mt-3 text-base text-text-muted max-w-xl mx-auto leading-relaxed">
            Create your profile in minutes, find your batchmates, discover mentors, and contribute to the community.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button as={Link} to="/register" size="lg" className="w-full sm:w-auto shadow-md">
              Create Your Account Now
            </Button>
            <Button as={Link} to="/alumni" variant="outline" size="lg" className="w-full sm:w-auto bg-surface">
              Browse Alumni Directory
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
