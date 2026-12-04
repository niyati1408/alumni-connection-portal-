import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { extractErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/ui/Button'
import FormField from '../../components/ui/FormField'
import Card from '../../components/ui/Card'
import { validateEmail } from '../../utils/validators'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError(null)

    const fieldErrors = {
      email: validateEmail(email),
      password: password ? null : 'Password is required',
    }
    setErrors(fieldErrors)
    if (Object.values(fieldErrors).some(Boolean)) return

    setIsSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      toast.success('Welcome back to Alumora!')
      navigate('/dashboard')
    } catch (error) {
      const msg = extractErrorMessage(error)
      setSubmitError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 sm:px-6 bg-heritage-pattern">
      <div className="w-full max-w-md">
        {/* Brand Header */}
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
            Welcome back to Alumora
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-text-muted">
            Gujarat Vidyapith Alumni &amp; Student Network
          </p>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-xl">
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            <FormField
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              placeholder="e.g. name@gujaratvidyapith.org"
              autoComplete="email"
              required
            />

            <div className="relative">
              <FormField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-8 text-xs font-semibold text-text-muted hover:text-text cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span>Remember me</span>
              </label>

              <Link
                to="/forgot-password"
                className="font-semibold text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-lg bg-error-light p-3 text-xs font-medium text-error border border-error/20 flex items-start gap-2"
              >
                <span className="shrink-0">⚠</span>
                <span>{submitError}</span>
              </div>
            )}

            <Button
              type="submit"
              size="md"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="mt-2 w-full shadow-xs"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In to Alumora'}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-border/80 text-center">
            <p className="text-xs text-text-muted">
              Don't have an account yet?{' '}
              <Link to="/register" className="font-bold text-primary hover:underline">
                Create an account →
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
