import { apiClient } from './client'

export const studentApi = {
  getMyProfile: () => apiClient.get('/students/me').then((r) => r.data),
  updateMyProfile: (payload) => apiClient.put('/students/me', payload).then((r) => r.data),
  uploadResume: (file, onUploadProgress) => {
    if (!file) {
      return Promise.reject(new Error('No file selected for upload'))
    }
    const formData = new FormData()
    formData.append('file', file, file.name || 'resume.pdf')
    return apiClient
      .post('/students/me/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      })
      .then((r) => r.data)
  },
  getPublicProfile: (userId) => apiClient.get(`/students/${userId}/public`).then((r) => r.data),
  getProfile: (userId) => apiClient.get(`/students/${userId}`).then((r) => r.data),
  requestResumeReview: (payload) => apiClient.post('/students/me/resume-review-requests', payload).then((r) => r.data),
}
