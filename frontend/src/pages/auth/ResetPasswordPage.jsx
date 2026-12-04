import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authApi } from '../../api/authApi'
import { extractErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/ui/Button'
import FormField from '../../components/ui/FormField'
import Card from '../../components/ui/Card'
import { validateConfirmPassword, validatePassword } from '../../utils/validators'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const navigate = useNavigate()
  const toast = useToast()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError(null)

    if (!token) {
      setSubmitError('Missing or invalid reset token. Please request a new link.')
      return
    }

    const fieldErrors = {
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    }
    setErrors(fieldErrors)
    if (Object.values(fieldErrors).some(Boolean)) return

    setIsSubmitting(true)
    try {
      await authApi.resetPassword({ token, newPassword: password })
      toast.success('Password reset successfully! Please log in.')
      navigate('/login')
    } catch (err) {
      const msg = extractErrorMessage(err)
      setSubmitError(msg)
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
            Set a new password
          </h1>
          <p className="mt-1.5 text-xs text-text-muted">
            Enter your new secure password below.
          </p>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-xl">
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            <div className="relative">
              <FormField
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                placeholder="Enter new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-8 text-xs font-semibold text-text-muted hover:text-text cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <FormField
              label="Confirm New Password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              placeholder="Re-enter new password"
              required
            />

            {submitError && (
              <div role="alert" className="rounded-lg bg-error-light p-3 text-xs font-medium text-error border border-error/20">
                {submitError}
              </div>
            )}

            <Button
              type="submit"
              size="md"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="mt-2 w-full shadow-xs"
            >
              {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
            </Button>
          </form>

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
