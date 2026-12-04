import { apiClient } from './client'

export const communityApi = {
  createPost: (payload) => apiClient.post('/community/posts', payload).then((r) => r.data),
  listFeed: (params) => apiClient.get('/community/posts', { params }).then((r) => r.data),
  getPost: (postId) => apiClient.get(`/community/posts/${postId}`).then((r) => r.data),
  deletePost: (postId) => apiClient.delete(`/community/posts/${postId}`).then((r) => r.data),

  addComment: (postId, payload) => apiClient.post(`/community/posts/${postId}/comments`, payload).then((r) => r.data),
  listComments: (postId, params) => apiClient.get(`/community/posts/${postId}/comments`, { params }).then((r) => r.data),
  deleteComment: (postId, commentId) => apiClient.delete(`/community/posts/${postId}/comments/${commentId}`).then((r) => r.data),

  like: (postId) => apiClient.post(`/community/posts/${postId}/like`).then((r) => r.data),
  unlike: (postId) => apiClient.delete(`/community/posts/${postId}/like`).then((r) => r.data),
  save: (postId) => apiClient.post(`/community/posts/${postId}/save`).then((r) => r.data),
  unsave: (postId) => apiClient.delete(`/community/posts/${postId}/save`).then((r) => r.data),
  listSaved: (params) => apiClient.get('/community/saved', { params }).then((r) => r.data),

  createThread: (payload) => apiClient.post('/community/discussions', payload).then((r) => r.data),
  listThreads: (params) => apiClient.get('/community/discussions', { params }).then((r) => r.data),
  getThread: (threadId) => apiClient.get(`/community/discussions/${threadId}`).then((r) => r.data),
  deleteThread: (threadId) => apiClient.delete(`/community/discussions/${threadId}`).then((r) => r.data),
  addReply: (threadId, payload) => apiClient.post(`/community/discussions/${threadId}/replies`, payload).then((r) => r.data),
  listReplies: (threadId, params) => apiClient.get(`/community/discussions/${threadId}/replies`, { params }).then((r) => r.data),
}
