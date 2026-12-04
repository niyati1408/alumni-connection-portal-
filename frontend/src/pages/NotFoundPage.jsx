import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 sm:px-6 bg-heritage-pattern">
      <div className="w-full max-w-md text-center">
        <Card variant="default" padding="lg" className="border-border shadow-xl">
          <Badge variant="primary" size="sm" className="mb-2">404 Error</Badge>
          <div className="text-5xl font-extrabold text-primary font-serif my-2">
            404
          </div>
          <h1 className="text-xl font-bold text-text font-serif">
            Page Not Found
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-text-muted leading-relaxed">
            The page you are looking for might have been moved, renamed, or is temporarily unavailable.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <Button as={Link} to="/" variant="outline" size="sm" className="w-full sm:w-auto">
              Return Home
            </Button>
            <Button as={Link} to="/dashboard" size="sm" className="w-full sm:w-auto">
              Go to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
