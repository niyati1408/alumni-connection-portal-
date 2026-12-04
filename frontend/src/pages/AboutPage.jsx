import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-bg py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="primary" size="md">Vidyapith Heritage &amp; Community</Badge>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary font-serif">
            About Gujarat Vidyapith &amp; Alumora
          </h1>
          <p className="mt-4 text-base sm:text-lg text-text-muted leading-relaxed">
            Preserving a century of Gandhian values, academic excellence, and community service through a modern alumni networking platform.
          </p>
        </div>

        {/* Story Section */}
        <div className="mt-12 grid gap-8 md:grid-cols-2 items-center">
          <div className="flex flex-col gap-4 text-sm sm:text-base text-text leading-relaxed">
            <h2 className="text-2xl font-bold text-text font-serif">
              A Living Tradition Since 1920
            </h2>
            <p>
              Gujarat Vidyapith was founded on October 18, 1920 by Mahatma Gandhi as a national university promoting education free from colonial rule. For over a century, the institution has stood for self-reliance (Swavalamban), truth (Satya), non-violence (Ahimsa), and rural service.
            </p>
            <p>
              Across its campuses in Ahmedabad, Sadra, and Randheja, thousands of graduates have gone on to serve society in education, social work, rural development, science, journalism, government, and industry.
            </p>
          </div>

          <Card variant="accent" padding="lg" className="border-accent/30">
            <h3 className="text-lg font-bold text-accent-dark font-serif">
              The Alumora Mission
            </h3>
            <p className="mt-2 text-sm text-text-muted leading-relaxed">
              Alumora is built to ensure that no Vidyapith student walks alone. By uniting alumni across all batches, disciplines, and career stages, we provide a warm, professional bridge for mentorship, career advice, and community collaboration.
            </p>
            <div className="mt-6 pt-4 border-t border-accent/20 flex flex-col gap-2 text-xs font-semibold text-text">
              <div className="flex items-center gap-2">
                <span>🌱</span>
                <span>Bridging students with industry veterans</span>
              </div>
              <div className="flex items-center gap-2">
                <span>🤝</span>
                <span>Fostering mentorship and referral support</span>
              </div>
              <div className="flex items-center gap-2">
                <span>🏛️</span>
                <span>Preserving our unique collegiate heritage</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Campuses & Faculties */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center text-text font-serif mb-8">
            Campuses &amp; Faculties Represented
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <Card variant="default" padding="md">
              <span className="text-2xl mb-2 block">🏫</span>
              <h3 className="font-bold text-base text-text font-serif">Ahmedabad Main Campus</h3>
              <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                Home to the central faculties including Computer Science, Social Work, Hindi, Gujarati Literature, History, and Gandhian Studies.
              </p>
            </Card>

            <Card variant="default" padding="md">
              <span className="text-2xl mb-2 block">🌾</span>
              <h3 className="font-bold text-base text-text font-serif">Sadra Rural Campus</h3>
              <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                Renowned for Physical Education, Sports Science, Rural Economics, and hands-on community leadership programs.
              </p>
            </Card>

            <Card variant="default" padding="md">
              <span className="text-2xl mb-2 block">🔬</span>
              <h3 className="font-bold text-base text-text font-serif">Randheja Campus</h3>
              <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                Specializing in Rural Development, Agricultural Extension, Applied Sciences, and Environmental Management.
              </p>
            </Card>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 rounded-2xl bg-surface border border-border p-8 text-center card-warm-shadow">
          <h2 className="text-2xl font-bold text-primary font-serif">Join the Vidyapith Network</h2>
          <p className="mt-2 text-sm text-text-muted max-w-md mx-auto">
            Become a part of the vibrant ALUMORA network to connect with batchmates and guide the next generation.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button as={Link} to="/register" size="md">
              Get Started
            </Button>
            <Button as={Link} to="/alumni" variant="outline" size="md">
              Explore Directory
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
