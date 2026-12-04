import { apiClient } from './client'

export const chatApi = {
  startConversation: (payload) => apiClient.post('/chat/conversations', payload).then((r) => r.data),
  listConversations: (params) => apiClient.get('/chat/conversations', { params }).then((r) => r.data),
  listMessages: (conversationId, params) => apiClient.get(`/chat/conversations/${conversationId}/messages`, { params }).then((r) => r.data),
  markRead: (conversationId) => apiClient.patch(`/chat/conversations/${conversationId}/read`).then((r) => r.data),
}
