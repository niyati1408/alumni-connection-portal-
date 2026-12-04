import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '../../api/authApi'
import { extractErrorMessage } from '../../api/client'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState('loading') // 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState(null)

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setErrorMessage('Verification token is missing.')
      return
    }

    authApi
      .verifyEmail(token)
      .then(() => setStatus('success'))
      .catch((err) => {
        setStatus('error')
        setErrorMessage(extractErrorMessage(err))
      })
  }, [token])

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 sm:px-6 bg-heritage-pattern">
      <div className="w-full max-w-md">
        <Card variant="default" padding="lg" className="border-border shadow-xl text-center">
          {status === 'loading' && (
            <div className="py-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-subtle text-primary mx-auto mb-3 animate-spin">
                ⏳
              </div>
              <h1 className="text-lg font-bold text-text font-serif">Verifying your email...</h1>
              <p className="mt-1 text-xs text-text-muted">Connecting with Vidyapith auth servers.</p>
            </div>
          )}

          {status === 'success' && (
            <div className="py-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-light text-success text-2xl mx-auto mb-3">
                ✓
              </div>
              <h1 className="text-xl font-bold text-text font-serif">Email Verified Successfully!</h1>
              <p className="mt-2 text-xs sm:text-sm text-text-muted leading-relaxed">
                Your Gujarat Vidyapith account email is now confirmed. You have full access to all network features.
              </p>
              <div className="mt-6">
                <Button as={Link} to="/dashboard" size="md" className="w-full">
                  Go to Dashboard →
                </Button>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="py-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-error-light text-error text-2xl mx-auto mb-3">
                ✕
              </div>
              <h1 className="text-xl font-bold text-text font-serif">Verification Failed</h1>
              <p className="mt-2 text-xs sm:text-sm text-error leading-relaxed">
                {errorMessage || 'The verification link may have expired or already been used.'}
              </p>
              <div className="mt-6 flex justify-center gap-2">
                <Button as={Link} to="/login" variant="outline" size="sm">
                  Sign In
                </Button>
                <Button as={Link} to="/dashboard" size="sm">
                  Go to Dashboard
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
