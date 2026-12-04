import { apiClient } from './client'

export const notificationApi = {
  list: (params) => apiClient.get('/notifications', { params }).then((r) => r.data),
  unreadCount: () => apiClient.get('/notifications/unread-count').then((r) => r.data),
  markRead: (id) => apiClient.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => apiClient.patch('/notifications/read-all').then((r) => r.data),
  getPreferences: () => apiClient.get('/notifications/preferences').then((r) => r.data),
  updatePreferences: (payload) => apiClient.put('/notifications/preferences', payload).then((r) => r.data),
}
