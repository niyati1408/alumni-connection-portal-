import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../../api/authApi'
import { extractErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/ui/Button'
import FormField from '../../components/ui/FormField'
import Card from '../../components/ui/Card'
import { validateEmail } from '../../utils/validators'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const toast = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)

    const emailErr = validateEmail(email)
    if (emailErr) {
      setError(emailErr)
      return
    }

    setIsSubmitting(true)
    try {
      const res = await authApi.forgotPassword(email.trim())
      setSuccessMessage(res.message || 'If an account exists for that email, a password reset link has been sent.')
      toast.success('Reset link dispatched')
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 sm:px-6 bg-heritage-pattern">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-serif font-bold text-lg shadow-sm">
              A
            </div>
            <span className="text-2xl font-bold tracking-tight text-primary font-serif">
              ALUMORA
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-text font-serif">
            Reset your password
          </h1>
          <p className="mt-1.5 text-xs text-text-muted">
            Enter your registered email and we'll send a password recovery link.
          </p>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-xl">
          {successMessage ? (
            <div className="text-center py-4">
              <span className="text-3xl block mb-2">✉️</span>
              <h2 className="text-base font-bold text-text font-serif">Check your email</h2>
              <p className="mt-2 text-xs text-text-muted leading-relaxed">
                {successMessage}
              </p>
              <div className="mt-6">
                <Button as={Link} to="/login" variant="outline" size="sm" className="w-full">
                  Return to Login
                </Button>
              </div>
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
              <FormField
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error}
                placeholder="name@gujaratvidyapith.org"
                autoComplete="email"
                required
              />

              <Button
                type="submit"
                size="md"
                loading={isSubmitting}
                disabled={isSubmitting}
                className="mt-2 w-full shadow-xs"
              >
                {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
              </Button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-border/80 text-center">
            <Link to="/login" className="text-xs font-semibold text-primary hover:underline">
              ← Back to Sign In
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
