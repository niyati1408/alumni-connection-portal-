import { apiClient } from './client'

export const eventApi = {
  create: (payload) => apiClient.post('/events', payload).then((r) => r.data),
  update: (eventId, payload) => apiClient.put(`/events/${eventId}`, payload).then((r) => r.data),
  cancel: (eventId) => apiClient.delete(`/events/${eventId}`).then((r) => r.data),
  list: (params) => apiClient.get('/events', { params }).then((r) => r.data),
  listMine: (params) => apiClient.get('/events/mine', { params }).then((r) => r.data),
  get: (eventId) => apiClient.get(`/events/${eventId}`).then((r) => r.data),
  register: (eventId) => apiClient.post(`/events/${eventId}/register`).then((r) => r.data),
  cancelRegistration: (eventId) => apiClient.delete(`/events/${eventId}/register`).then((r) => r.data),
  listAttendees: (eventId, params) => apiClient.get(`/events/${eventId}/registrations`, { params }).then((r) => r.data),
}
