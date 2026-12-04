import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-bg py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Badge variant="primary" size="sm" className="mb-2">Platform Policies</Badge>
          <h1 className="text-3xl font-extrabold text-primary font-serif">
            Terms of Service
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Last updated: {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-sm flex flex-col gap-6 text-sm text-text leading-relaxed">
          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">1. Welcome to Alumora</h2>
            <p>
              Alumora is the alumni and student networking platform designed for the Gujarat Vidyapith collegiate community. By registering for or using Alumora, you agree to comply with these terms, uphold Gujarat Vidyapith's ethical standards, and maintain respectful, constructive conduct.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">2. Eligibility &amp; Account Responsibility</h2>
            <p>
              Membership is open to current students, enrolled fellows, and recognized alumni of Gujarat Vidyapith. Users must provide accurate academic and professional information. Accounts impersonating others or misrepresenting credentials will be suspended.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">3. Community Standards &amp; Mentorship Conduct</h2>
            <p>
              Alumora provides a safe, welcoming environment for career mentorship, knowledge exchange, and professional fellowship. Harassment, hate speech, unauthorized commercial solicitation, and spam are strictly prohibited and subject to immediate administrative moderation.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">4. Privacy &amp; Career Document Sharing</h2>
            <p>
              Student resumes and contact details shared during 1:1 mentorship requests must be respected and protected in accordance with our Privacy Policy.
            </p>
          </section>

          <div className="pt-4 border-t border-border/80 flex items-center justify-between">
            <Button as={Link} to="/" variant="outline" size="sm">
              ← Return Home
            </Button>
            <Button as={Link} to="/privacy" size="sm">
              View Privacy Policy →
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
