import { apiClient } from './client'

export const alumniApi = {
  getMyProfile: () => apiClient.get('/alumni/me').then((r) => r.data),
  updateMyProfile: (payload) => apiClient.put('/alumni/me', payload).then((r) => r.data),
  addAchievement: (payload) => apiClient.post('/alumni/me/achievements', payload).then((r) => r.data),
  removeAchievement: (achievementId) => apiClient.delete(`/alumni/me/achievements/${achievementId}`).then((r) => r.data),
  getProfile: (userId) => apiClient.get(`/alumni/${userId}`).then((r) => r.data),
  searchDirectory: (params) => apiClient.get('/alumni/search', { params }).then((r) => r.data),
}
