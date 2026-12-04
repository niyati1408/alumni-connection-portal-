import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, allowIncompleteProfile = false, requireRole }) {
  const { isAuthenticated, isLoading, needsOnboarding, user } = useAuth()

  if (isLoading) {
    return <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center text-text-muted">Loading…</div>
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  if (requireRole && user?.role !== requireRole) {
    return <Navigate to="/dashboard" replace />
  }
  if (needsOnboarding && !allowIncompleteProfile) {
    return <Navigate to="/onboarding" replace />
  }
  return children
}
