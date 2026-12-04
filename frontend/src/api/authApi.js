import { apiClient } from './client'

export const authApi = {
  sendOtp: (payload) => apiClient.post('/auth/send-otp', payload).then((r) => r.data),
  verifyOtp: (payload) => apiClient.post('/auth/verify-otp', payload).then((r) => r.data),
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  refresh: (refreshToken) => apiClient.post('/auth/refresh', { refreshToken }).then((r) => r.data),
  logout: (refreshToken) => apiClient.post('/auth/logout', { refreshToken }).then((r) => r.data),
  verifyEmail: (token) => apiClient.get('/auth/verify-email', { params: { token } }).then((r) => r.data),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => apiClient.post('/auth/reset-password', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
}
