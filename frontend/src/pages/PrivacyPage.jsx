import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-bg py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Badge variant="primary" size="sm" className="mb-2">Data Protection</Badge>
          <h1 className="text-3xl font-extrabold text-primary font-serif">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Last updated: {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-sm flex flex-col gap-6 text-sm text-text leading-relaxed">
          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">1. Information We Collect</h2>
            <p>
              We collect your name, email address, password hash, role (student, alumni, admin), Vidyapith department, batch year, professional background, skills, and optional resume documents provided during onboarding.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">2. How Your Information is Used</h2>
            <p>
              Your profile information helps peers discover you in the directory, allows students to request career mentorship, powers real-time messaging, and ensures event coordination. We never sell your personal data to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">3. Visibility &amp; Permissions</h2>
            <p>
              Public profiles display your name, role, department, and skills. Resumes and direct contact information are only accessible to verified and connected members of the Gujarat Vidyapith network.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-text font-serif mb-2">4. Your Controls</h2>
            <p>
              You may review, update, or remove your profile information and email preferences at any time via your Account Settings.
            </p>
          </section>

          <div className="pt-4 border-t border-border/80 flex items-center justify-between">
            <Button as={Link} to="/" variant="outline" size="sm">
              ← Return Home
            </Button>
            <Button as={Link} to="/terms" size="sm">
              View Terms of Service →
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
