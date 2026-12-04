import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api/authApi'
import { extractErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import Button from '../../components/ui/Button'
import FormField from '../../components/ui/FormField'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
} from '../../utils/validators'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  // Steps: 'ROLE_SELECT' | 'FORM' | 'OTP'
  const [step, setStep] = useState('ROLE_SELECT')
  const [selectedRole, setSelectedRole] = useState(null) // 'STUDENT' | 'ALUMNI'

  // Form fields
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSendingOtp, setIsSendingOtp] = useState(false)

  // OTP state
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const [otpError, setOtpError] = useState(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [isResending, setIsResending] = useState(false)

  const otpInputRefs = useRef([])

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0))
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [resendCooldown])

  // Focus first OTP input when entering OTP step
  useEffect(() => {
    if (step === 'OTP' && otpInputRefs.current[0]) {
      setTimeout(() => {
        otpInputRefs.current[0]?.focus()
      }, 100)
    }
  }, [step])

  const handleRoleChoose = (role) => {
    setSelectedRole(role)
    setStep('FORM')
  }

  // Step 2: Validate details and send OTP via SMTP
  const handleSendOtp = async (e) => {
    e.preventDefault()
    setSubmitError(null)

    const fieldErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    }
    setErrors(fieldErrors)
    if (Object.values(fieldErrors).some(Boolean)) return

    setIsSendingOtp(true)
    try {
      await authApi.sendOtp({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        role: selectedRole,
      })
      toast.success(`Verification code sent to ${email.trim()}`)
      setOtpDigits(['', '', '', '', '', ''])
      setOtpError(null)
      setResendCooldown(60)
      setStep('OTP')
    } catch (error) {
      const msg = extractErrorMessage(error)
      setSubmitError(msg)
      toast.error(msg)
    } finally {
      setIsSendingOtp(false)
    }
  }

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return
    setIsResending(true)
    setOtpError(null)

    try {
      await authApi.sendOtp({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        role: selectedRole,
      })
      toast.success('A new OTP has been sent to your email.')
      setResendCooldown(60)
      setOtpDigits(['', '', '', '', '', ''])
      otpInputRefs.current[0]?.focus()
    } catch (error) {
      const msg = extractErrorMessage(error)
      setOtpError(msg)
      toast.error(msg)
    } finally {
      setIsResending(false)
    }
  }

  // Handle individual OTP digit changes
  const handleOtpChange = (index, value) => {
    // Only accept numeric characters
    const cleanVal = value.replace(/\D/g, '')

    if (cleanVal.length > 1) {
      // User pasted multiple characters into a single box
      handleOtpPaste(cleanVal)
      return
    }

    const newDigits = [...otpDigits]
    newDigits[index] = cleanVal
    setOtpDigits(newDigits)
    setOtpError(null)

    // Auto-advance to next box if filled
    if (cleanVal && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  // Handle paste across the OTP input
  const handleOtpPaste = (pastedText) => {
    const digits = pastedText.replace(/\D/g, '').slice(0, 6).split('')
    if (digits.length === 0) return

    const newDigits = ['', '', '', '', '', '']
    digits.forEach((d, i) => {
      newDigits[i] = d
    })
    setOtpDigits(newDigits)
    setOtpError(null)

    // Focus last filled digit or 6th box
    const focusIndex = Math.min(digits.length, 5)
    otpInputRefs.current[focusIndex]?.focus()
  }

  // Handle backspace key navigation
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  // Step 3: Complete registration with OTP
  const handleVerifyAndRegister = async (e) => {
    e.preventDefault()
    setOtpError(null)

    const otpCode = otpDigits.join('')
    if (otpCode.length !== 6) {
      setOtpError('Please enter all 6 digits of the verification code.')
      return
    }

    setIsVerifying(true)
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: selectedRole,
        otp: otpCode,
      })
      toast.success('Registration successful! Welcome to Alumora.')
      navigate('/onboarding')
    } catch (error) {
      const msg = extractErrorMessage(error)
      setOtpError(msg)
      toast.error(msg)
    } finally {
      setIsVerifying(false)
    }
  }

  // SCREEN 1: Role Selection ("Who are you?")
  if (step === 'ROLE_SELECT') {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 sm:px-6 bg-heritage-pattern">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white font-serif font-bold text-lg shadow-sm">
                A
              </div>
              <span className="text-2xl font-bold tracking-tight text-primary font-serif">
                ALUMORA
              </span>
            </Link>
            <h1 className="text-3xl font-extrabold text-text font-serif">
              Join the Gujarat Vidyapith Network
            </h1>
            <p className="mt-2 text-sm text-text-muted max-w-md mx-auto">
              Please choose how you would like to join the Alumora collegiate community.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Student Role Card */}
            <div
              onClick={() => handleRoleChoose('STUDENT')}
              className="group flex flex-col justify-between p-6 sm:p-7 rounded-2xl border-2 border-border/80 bg-surface hover:border-primary card-warm-shadow card-hover-effect cursor-pointer text-left transition-all"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-2xl border border-amber-200">
                    🎓
                  </span>
                  <Badge variant="student" size="sm">Current Student</Badge>
                </div>
                <h2 className="mt-4 text-xl font-bold text-text font-serif group-hover:text-primary transition-colors">
                  I am a Student
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-text-muted leading-relaxed">
                  Connect with alumni, discover mentors, request resume reviews, and explore career guidance from seniors.
                </p>
                <ul className="mt-4 flex flex-col gap-2 text-xs text-text-muted">
                  <li className="flex items-center gap-2">
                    <span className="text-success font-bold">✓</span> Find alumni from your department
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-success font-bold">✓</span> 1:1 direct chat &amp; mentorship
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-success font-bold">✓</span> Event registrations &amp; discussions
                  </li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-border/60">
                <Button variant="outline" size="sm" className="w-full group-hover:bg-primary group-hover:text-white transition-colors">
                  Continue as Student →
                </Button>
              </div>
            </div>

            {/* Alumni Role Card */}
            <div
              onClick={() => handleRoleChoose('ALUMNI')}
              className="group flex flex-col justify-between p-6 sm:p-7 rounded-2xl border-2 border-border/80 bg-surface hover:border-primary card-warm-shadow card-hover-effect cursor-pointer text-left transition-all"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-2xl border border-stone-300">
                    🏛️
                  </span>
                  <Badge variant="alumni" size="sm">Vidyapith Alumnus</Badge>
                </div>
                <h2 className="mt-4 text-xl font-bold text-text font-serif group-hover:text-primary transition-colors">
                  I am an Alumnus
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-text-muted leading-relaxed">
                  Stay connected with batchmates, mentor students, share career updates, and give back to Gujarat Vidyapith.
                </p>
                <ul className="mt-4 flex flex-col gap-2 text-xs text-text-muted">
                  <li className="flex items-center gap-2">
                    <span className="text-success font-bold">✓</span> Build a verified professional profile
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-success font-bold">✓</span> Mentor students &amp; review resumes
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-success font-bold">✓</span> Host events &amp; publish career posts
                  </li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-border/60">
                <Button variant="primary" size="sm" className="w-full">
                  Continue as Alumni →
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-text-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-primary hover:underline">
                Sign In here →
              </Link>
            </p>
          </div>
        </div>
      </div>
    )
  }

  // SCREEN 3: OTP Verification Screen
  if (step === 'OTP') {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 sm:px-6 bg-heritage-pattern">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-primary text-2xl mx-auto mb-3 shadow-sm border border-amber-200">
              ✉️
            </div>
            <h1 className="text-2xl font-bold text-text font-serif">
              Verify Your Email Address
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-text-muted leading-relaxed">
              We sent a 6-digit verification code to <br />
              <strong className="text-text font-semibold">{email}</strong>
            </p>
          </div>

          <Card variant="default" padding="lg" className="border-border shadow-xl">
            <form onSubmit={handleVerifyAndRegister} className="flex flex-col gap-5">
              <div>
                <label className="block text-center text-xs font-semibold text-text uppercase tracking-wider mb-3">
                  Enter 6-Digit OTP
                </label>

                {/* 6 Digit Input Boxes */}
                <div
                  className="flex justify-center gap-2 sm:gap-3"
                  onPaste={(e) => {
                    e.preventDefault()
                    const pastedData = e.clipboardData.getData('text')
                    handleOtpPaste(pastedData)
                  }}
                >
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (otpInputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`h-12 w-11 sm:h-14 sm:w-12 text-center text-xl sm:text-2xl font-bold rounded-xl border-2 transition-all outline-none focus:ring-2 focus:ring-primary/20 ${
                        digit
                          ? 'border-primary bg-primary-subtle text-primary'
                          : 'border-border bg-surface text-text hover:border-text-muted focus:border-primary'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {otpError && (
                <div
                  role="alert"
                  className="rounded-lg bg-error-light p-3 text-xs font-medium text-error border border-error/20 flex items-start gap-2"
                >
                  <span className="shrink-0">⚠</span>
                  <span>{otpError}</span>
                </div>
              )}

              <Button
                type="submit"
                size="md"
                loading={isVerifying}
                disabled={isVerifying || otpDigits.some((d) => !d)}
                className="w-full shadow-xs"
              >
                {isVerifying ? 'Verifying Code...' : 'Verify & Complete Registration →'}
              </Button>

              <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-text-muted gap-2 pt-2 border-t border-border/60">
                <span>Didn't receive the email?</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isResending}
                  className={`font-semibold transition-colors cursor-pointer ${
                    resendCooldown > 0 || isResending
                      ? 'text-text-muted opacity-60 cursor-not-allowed'
                      : 'text-primary hover:underline'
                  }`}
                >
                  {isResending
                    ? 'Sending...'
                    : resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : 'Resend OTP'}
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setStep('FORM')}
                  className="text-xs text-text-muted hover:text-primary transition-colors cursor-pointer"
                >
                  ← Edit registration details
                </button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    )
  }

  // SCREEN 2: Account Creation Form
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 sm:px-6 bg-heritage-pattern">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <button
            type="button"
            onClick={() => setStep('ROLE_SELECT')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-text-muted hover:text-primary transition-colors mb-3 cursor-pointer"
          >
            ← Change Role ({selectedRole === 'STUDENT' ? 'Student' : 'Alumni'})
          </button>
          <h1 className="text-2xl font-bold text-text font-serif">
            Create your {selectedRole === 'STUDENT' ? 'Student' : 'Alumni'} Account
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Step 1: Enter your details to receive an OTP verification code
          </p>
        </div>

        <Card variant="default" padding="lg" className="border-border shadow-xl">
          <form className="flex flex-col gap-4" onSubmit={handleSendOtp} noValidate>
            <FormField
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              placeholder="e.g. Anand Patel"
              autoComplete="name"
              required
            />

            <FormField
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              placeholder="e.g. anand@gujaratvidyapith.org"
              autoComplete="email"
              required
            />

            <div className="relative">
              <FormField
                label="Password (min. 8 chars, 1 letter & 1 number)"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                placeholder="Create a secure password"
                autoComplete="new-password"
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

            <FormField
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
            />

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
              loading={isSendingOtp}
              disabled={isSendingOtp}
              className="mt-2 w-full shadow-xs"
            >
              {isSendingOtp
                ? 'Sending OTP...'
                : `Send OTP & Continue as ${selectedRole === 'STUDENT' ? 'Student' : 'Alumnus'} →`}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-border/80 text-center">
            <p className="text-xs text-text-muted">
              Already registered?{' '}
              <Link to="/login" className="font-bold text-primary hover:underline">
                Sign in to your account →
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
