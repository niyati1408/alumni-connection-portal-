import { apiClient } from './client'

export const connectionApi = {
  sendRequest: (payload) => apiClient.post('/connections/requests', payload).then((r) => r.data),
  accept: (id) => apiClient.patch(`/connections/requests/${id}/accept`).then((r) => r.data),
  reject: (id) => apiClient.patch(`/connections/requests/${id}/reject`).then((r) => r.data),
  cancel: (id) => apiClient.delete(`/connections/requests/${id}`).then((r) => r.data),
  remove: (id) => apiClient.delete(`/connections/${id}`).then((r) => r.data),
  getStatus: (otherUserId) => apiClient.get(`/connections/status/${otherUserId}`).then((r) => r.data),
  listReceived: (status, params) => apiClient.get('/connections/requests/received', { params: { status, ...params } }).then((r) => r.data),
  listSent: (status, params) => apiClient.get('/connections/requests/sent', { params: { status, ...params } }).then((r) => r.data),
  listConnections: (params) => apiClient.get('/connections', { params }).then((r) => r.data),
}
