import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

// Access token lives in memory only (not localStorage) so it can't be read by
// an injected script via storage APIs; the refresh token is the only thing
// persisted, since it's what survives a page reload.
let accessToken = null
let onAuthExpired = () => {}

export function setAccessToken(token) {
  accessToken = token
}

export function getAccessToken() {
  return accessToken
}

export function setOnAuthExpired(callback) {
  onAuthExpired = callback
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
})

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

let refreshPromise = null

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status
    const isAuthEndpoint = originalRequest?.url?.includes('/auth/login') || originalRequest?.url?.includes('/auth/refresh')

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true
      const refreshToken = localStorage.getItem('alumora_refresh_token')

      if (!refreshToken) {
        onAuthExpired()
        return Promise.reject(error)
      }

      try {
        refreshPromise = refreshPromise || axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken })
        const { data } = await refreshPromise
        refreshPromise = null

        setAccessToken(data.accessToken)
        localStorage.setItem('alumora_refresh_token', data.refreshToken)

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        refreshPromise = null
        localStorage.removeItem('alumora_refresh_token')
        onAuthExpired()
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

/** Extracts a human-readable, meaningful error message from an API or network error. */
export function extractErrorMessage(error) {
  if (!error) return 'An unknown error occurred. Please try again.'
  if (typeof error === 'string') return error

  if (error.response?.data) {
    const data = error.response.data
    if (typeof data === 'string' && data.trim()) return data
    if (data.message && typeof data.message === 'string' && data.message.trim()) {
      if (data.message.toLowerCase() === 'an unexpected error occurred') {
        const status = error.response.status
        if (status === 500) {
          return 'The server encountered an error processing your request. Please try again shortly.'
        }
        if (status === 503) {
          return 'Service is temporarily unavailable. Please try again in a moment.'
        }
      }
      return data.message
    }
    if (data.error && typeof data.error === 'string' && data.error.trim()) {
      return data.error
    }
  }

  if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
    return 'Unable to connect to the server. Please check your network or ensure backend services are running.'
  }
  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    return 'Server request timed out. Please try again.'
  }

  return error.message || 'Something went wrong. Please try again.'
}
