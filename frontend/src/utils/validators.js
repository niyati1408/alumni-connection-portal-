const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Mirrors the backend's Auth Service RegisterRequest/ResetPasswordRequest pattern — Section 16
// requires client-side validation for UX with server-side validation as the actual security boundary.
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).+$/

export function validateEmail(value) {
  if (!value.trim()) return 'Email is required'
  if (!EMAIL_RE.test(value)) return 'Enter a valid email address'
  return null
}

export function validatePassword(value) {
  if (!value) return 'Password is required'
  if (value.length < 8) return 'Password must be at least 8 characters'
  if (!PASSWORD_RE.test(value)) return 'Password must contain at least one letter and one number'
  return null
}

export function validateFullName(value) {
  if (!value.trim()) return 'Full name is required'
  if (value.trim().length > 150) return 'Full name is too long'
  return null
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password'
  if (password !== confirmPassword) return 'Passwords do not match'
  return null
}
