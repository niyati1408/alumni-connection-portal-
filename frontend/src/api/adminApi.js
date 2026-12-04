import { apiClient } from './client'

export const adminApi = {
  getAnalytics: () => apiClient.get('/admin/analytics').then((r) => r.data),

  listUsers: (params) => apiClient.get('/admin/users', { params }).then((r) => r.data),
  setUserActive: (userId, active) => apiClient.patch(`/admin/users/${userId}/active`, { active }).then((r) => r.data),

  listUnverifiedAlumni: (params) => apiClient.get('/admin/alumni/unverified', { params }).then((r) => r.data),
  verifyAlumni: (userId) => apiClient.patch(`/admin/alumni/${userId}/verify`).then((r) => r.data),

  listPosts: (params) => apiClient.get('/admin/posts', { params }).then((r) => r.data),
  deletePost: (postId, reason) => apiClient.delete(`/admin/posts/${postId}`, { data: { reason } }).then((r) => r.data),

  listEvents: (params) => apiClient.get('/admin/events', { params }).then((r) => r.data),
  cancelEvent: (eventId, reason) => apiClient.delete(`/admin/events/${eventId}`, { data: { reason } }).then((r) => r.data),

  getModerationLog: (params) => apiClient.get('/admin/moderation-log', { params }).then((r) => r.data),
}
