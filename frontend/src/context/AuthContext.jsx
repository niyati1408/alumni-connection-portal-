import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/authApi'
import { studentApi } from '../api/studentApi'
import { alumniApi } from '../api/alumniApi'
import { setAccessToken, setOnAuthExpired } from '../api/client'

const AuthContext = createContext(null)

const REFRESH_TOKEN_KEY = 'alumora_refresh_token'

function profileApiFor(role) {
  if (role === 'STUDENT') return studentApi
  if (role === 'ALUMNI') return alumniApi
  return null // ADMIN has no profile — Admin Service isn't built yet
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const clearSession = useCallback(() => {
    setAccessToken(null)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    setUser(null)
    setProfile(null)
  }, [])

  const refreshProfile = useCallback(async (role) => {
    const api = profileApiFor(role)
    if (!api) return null
    try {
      const data = await api.getMyProfile()
      setProfile(data)
      return data
    } catch {
      // Profile row may not exist yet if Auth Service's best-effort creation call
      // failed (e.g. Student/Alumni Service was briefly down at registration time).
      setProfile(null)
      return null
    }
  }, [])

  const applyAuthResponse = useCallback(
    async (authResponse) => {
      setAccessToken(authResponse.accessToken)
      localStorage.setItem(REFRESH_TOKEN_KEY, authResponse.refreshToken)
      setUser(authResponse.user)
      await refreshProfile(authResponse.user.role)
    },
    [refreshProfile]
  )

  useEffect(() => {
    setOnAuthExpired(clearSession)
  }, [clearSession])

  // On first load, try to silently resume a session from the stored refresh token.
  useEffect(() => {
    const storedRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
    if (!storedRefreshToken) {
      setIsLoading(false)
      return
    }
    authApi
      .refresh(storedRefreshToken)
      .then(applyAuthResponse)
      .catch(() => localStorage.removeItem(REFRESH_TOKEN_KEY))
      .finally(() => setIsLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const register = useCallback(
    async (payload) => {
      const response = await authApi.register(payload)
      await applyAuthResponse(response)
      return response
    },
    [applyAuthResponse]
  )

  const login = useCallback(
    async (payload) => {
      const response = await authApi.login(payload)
      await applyAuthResponse(response)
      return response
    },
    [applyAuthResponse]
  )

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
    if (refreshToken) {
      try {
        await authApi.logout(refreshToken)
      } catch {
        // Best-effort — clear local session regardless of server-side revoke outcome.
      }
    }
    clearSession()
  }, [clearSession])

  const value = {
    user,
    profile,
    isLoading,
    isAuthenticated: !!user,
    needsOnboarding: !!user && user.role !== 'ADMIN' && profile != null && !profile.profileCompleted,
    register,
    login,
    logout,
    refreshProfile: () => refreshProfile(user?.role),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
