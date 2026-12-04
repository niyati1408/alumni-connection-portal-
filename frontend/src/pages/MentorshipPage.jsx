import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { alumniApi } from '../api/alumniApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import MentorCard from '../components/MentorCard'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import SearchBar from '../components/ui/SearchBar'
import EmptyState from '../components/ui/EmptyState'

const MENTORSHIP_DOMAINS = [
  'All Areas',
  'Software & Technology',
  'Social Development & NGOs',
  'Higher Education & Research',
  'Civil Services & Governance',
  'Rural Enterprise & Agriculture',
  'Journalism & Communications',
]

export default function MentorshipPage() {
  const { user } = useAuth()
  const isAlumni = user?.role === 'ALUMNI'

  const [mentors, setMentors] = useState([])
  const [selectedDomain, setSelectedDomain] = useState('All Areas')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadMentors = () => {
    setIsLoading(true)
    alumniApi
      .searchDirectory({
        query: searchQuery || undefined,
        skill: selectedDomain === 'All Areas' ? undefined : selectedDomain,
        size: 20,
      })
      .then((data) => setMentors(data.content || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  useEffect(loadMentors, [selectedDomain, searchQuery])

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-primary to-primary-dark p-8 sm:p-12 text-white shadow-xl relative overflow-hidden mb-10">
          <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-accent/20 blur-2xl" />
          <div className="relative z-10 max-w-2xl">
            <Badge variant="accent" size="sm" className="mb-3 bg-white/15 text-white border-white/30">
              Vidyapith Mentorship Ecosystem
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-serif leading-tight">
              Connect with Mentors &amp; Shape Your Future
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-white/90 leading-relaxed">
              Gujarat Vidyapith alumni are ready to offer 1:1 career guidance, resume reviews, interview preparation, and referral opportunities.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button as={Link} to="/alumni" size="sm" variant="accent">
                Browse All Alumni Mentors
              </Button>
              {isAlumni ? (
                <Button as={Link} to="/profile" size="sm" variant="outline" className="text-white border-white hover:bg-white/15">
                  Update Mentorship Areas
                </Button>
              ) : (
                <Button as={Link} to="/connections" size="sm" variant="outline" className="text-white border-white hover:bg-white/15">
                  View My Mentorship Connections
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* 3-Step Mentorship Journey */}
        <div className="mb-12">
          <h2 className="text-xl font-bold text-center text-text font-serif mb-6">
            How Mentorship Works in Alumora
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <Card variant="default" padding="md" className="text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-900 font-bold font-serif text-lg mx-auto mb-3 border border-amber-200">
                1
              </span>
              <h3 className="font-bold text-sm text-text font-serif">Discover a Mentor</h3>
              <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                Filter alumni by skills, company, or department to find mentors who align with your goals.
              </p>
            </Card>

            <Card variant="default" padding="md" className="text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-900 font-bold font-serif text-lg mx-auto mb-3 border border-amber-200">
                2
              </span>
              <h3 className="font-bold text-sm text-text font-serif">Connect &amp; Introduce</h3>
              <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                Send a connection request with a short note explaining your academic focus and questions.
              </p>
            </Card>

            <Card variant="default" padding="md" className="text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-900 font-bold font-serif text-lg mx-auto mb-3 border border-amber-200">
                3
              </span>
              <h3 className="font-bold text-sm text-text font-serif">Resume Review &amp; Chat</h3>
              <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                Request a formal resume review or exchange advice directly in real-time messages.
              </p>
            </Card>
          </div>
        </div>

        {/* Search & Domain Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
          <div className="flex-1 w-full">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search mentors by name, company, or topic expertise..."
            />
          </div>
        </div>

        {/* Mentors Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-text font-serif">
              Available Alumni Mentors ({mentors.length})
            </h2>
            <Link to="/alumni" className="text-xs font-semibold text-primary hover:underline">
              View Directory →
            </Link>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-60 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : mentors.length === 0 ? (
            <EmptyState
              icon="🤝"
              title="No mentors found matching your search"
              description="Try adjusting your keywords or browse the full alumni directory."
              actionLabel="Reset Search"
              onAction={() => setSearchQuery('')}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {mentors.map((mentor) => (
                <MentorCard key={mentor.userId} mentor={mentor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
