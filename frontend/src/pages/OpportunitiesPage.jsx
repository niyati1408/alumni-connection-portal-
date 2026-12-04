import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { communityApi } from '../api/communityApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import PostCard from '../components/PostCard'
import EmptyState from '../components/ui/EmptyState'

export default function OpportunitiesPage() {
  const { user } = useAuth()
  const isAlumni = user?.role === 'ALUMNI'

  const [careerPosts, setCareerPosts] = useState([])
  const [careerDiscussions, setCareerDiscussions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = () => {
    setIsLoading(true)
    setError(null)
    Promise.allSettled([
      communityApi.listFeed({ size: 10 }),
      communityApi.listThreads({ category: 'Internships & Jobs', size: 6 }),
    ]).then(([feedRes, threadsRes]) => {
      if (feedRes.status === 'fulfilled') {
        setCareerPosts(feedRes.value.content || [])
      }
      if (threadsRes.status === 'fulfilled') {
        setCareerDiscussions(threadsRes.value.content || [])
      }
      setIsLoading(false)
    })
  }

  useEffect(loadData, [])

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="accent" size="sm">Vidyapith Career Hub</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Career &amp; Referral Opportunities
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Discover openings, internship advice, and referral pathways shared across the Vidyapith network.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isAlumni && (
              <Button as={Link} to="/feed" size="sm">
                + Share Opportunity
              </Button>
            )}
            <Button as={Link} to="/alumni" variant="outline" size="sm">
              Search by Company
            </Button>
          </div>
        </div>

        {/* Informative Guidance Banner */}
        <div className="mt-8 grid md:grid-cols-3 gap-5">
          <Card variant="default" padding="md">
            <span className="text-2xl block mb-2">🎯</span>
            <h3 className="font-bold text-sm text-text font-serif">Internal Referrals</h3>
            <p className="mt-1 text-xs text-text-muted leading-relaxed">
              Connect with alumni at your dream company. Build a relationship and request a referral for open roles.
            </p>
          </Card>

          <Card variant="default" padding="md">
            <span className="text-2xl block mb-2">📄</span>
            <h3 className="font-bold text-sm text-text font-serif">Resume Reviews</h3>
            <p className="mt-1 text-xs text-text-muted leading-relaxed">
              Have your resume critiqued by experienced alumni before submitting job and internship applications.
            </p>
          </Card>

          <Card variant="default" padding="md">
            <span className="text-2xl block mb-2">💬</span>
            <h3 className="font-bold text-sm text-text font-serif">Career Discussions</h3>
            <p className="mt-1 text-xs text-text-muted leading-relaxed">
              Participate in job preparation threads, interview question discussions, and salary insights.
            </p>
          </Card>
        </div>

        {/* Content Stream */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column: Opportunity Posts */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-text font-serif">
                Recent Career Posts &amp; Updates
              </h2>
              <Link to="/feed" className="text-xs font-semibold text-primary hover:underline">
                View All Feed Posts →
              </Link>
            </div>

            {isLoading ? (
              <div className="flex flex-col gap-4">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface-alt" />
                ))}
              </div>
            ) : careerPosts.length === 0 ? (
              <EmptyState
                icon="🚀"
                title="No opportunity posts yet"
                description="Alumni frequently share hiring updates and guidance in the community feed."
                actionLabel="Explore Alumni Directory"
                onAction={() => (window.location.href = '/alumni')}
              />
            ) : (
              careerPosts.map((post) => (
                <PostCard key={post.id} post={post} onChange={loadData} />
              ))
            )}
          </div>

          {/* Right Sidebar: Job Preparation Forums */}
          <div className="flex flex-col gap-6">
            <Card variant="default" padding="md">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-text font-serif">
                  Internship &amp; Job Threads
                </h3>
                <Link to="/community/discussions" className="text-xs font-semibold text-primary hover:underline">
                  Forum →
                </Link>
              </div>

              {careerDiscussions.length > 0 ? (
                <div className="flex flex-col divide-y divide-border/60">
                  {careerDiscussions.map((t) => (
                    <Link
                      key={t.id}
                      to={`/community/discussions/${t.id}`}
                      className="py-2.5 group block"
                    >
                      <p className="text-xs font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
                        {t.title}
                      </p>
                      <p className="text-[11px] text-text-subtle mt-0.5">
                        {t.replyCount || 0} replies · by {t.createdByFullName}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted py-2">
                  No active job threads yet. Start one in the discussions forum.
                </p>
              )}

              <Button
                as={Link}
                to="/community/discussions"
                variant="outline"
                size="xs"
                className="w-full mt-3"
              >
                + Start Career Thread
              </Button>
            </Card>

            {/* Top Hiring Companies / Vidyapith Alumni Organizations */}
            <Card variant="subtle" padding="md">
              <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2">
                Top Alumni Organizations
              </h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Connect with Vidyapith seniors working in leading tech firms, NGOs, government departments, and research institutions.
              </p>
              <Button as={Link} to="/alumni" size="xs" variant="primary" className="mt-3 w-full">
                Search Alumni by Organization
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
