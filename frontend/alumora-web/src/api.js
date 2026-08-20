import axios from 'axios';

// Single axios instance for every call through the API Gateway.
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('alumora_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/login')) {
      localStorage.removeItem('alumora_token');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// ---------------- Auth ----------------
export const login = (email, password) => api.post('/auth/login', { email, password });
export const register = (data) => api.post('/auth/register', data);
export const me = () => api.get('/auth/me');

// ---------------- Student profiles ----------------
export const getStudentProfile = (userId) => api.get(`/students/${userId}`);
export const getMyStudentProfile = () => api.get('/students/me');
export const updateStudentProfile = (data) => api.put('/students/me', data);
export const searchStudents = (params) => api.get('/students/search', { params });
export const uploadResume = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post('/students/me/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
};

// ---------------- Alumni profiles ----------------
export const getAlumniProfile = (userId) => api.get(`/alumni/${userId}`);
export const getMyAlumniProfile = () => api.get('/alumni/me');
export const updateAlumniProfile = (data) => api.put('/alumni/me', data);
export const searchAlumni = (params) => api.get('/alumni/search', { params });

// ---------------- Connections ----------------
export const sendConnectionRequest = (data) => api.post('/connections/request', data);
export const pendingIncoming = () => api.get('/connections/pending/incoming');
export const pendingOutgoing = () => api.get('/connections/pending/outgoing');
export const acceptConnection = (id) => api.put(`/connections/${id}/accept`);
export const rejectConnection = (id) => api.put(`/connections/${id}/reject`);
export const myConnections = () => api.get('/connections/list');

// ---------------- Posts ----------------
export const getFeed = (page = 0, size = 50) => api.get('/posts', { params: { page, size } });
export const getPost = (id) => api.get(`/posts/${id}`);
export const getPostsByUser = (userId) => api.get(`/posts/user/${userId}`);
export const createPost = (data) => api.post('/posts', data);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);
export const toggleLike = (id) => api.post(`/posts/${id}/like`);
export const getComments = (id) => api.get(`/posts/${id}/comments`);
export const addComment = (id, content) => api.post(`/posts/${id}/comments`, { content });
export const deleteComment = (id) => api.delete(`/comments/${id}`);
export const toggleSave = (id) => api.post(`/posts/${id}/save`);
export const getSavedPosts = (userId) => api.get(`/posts/saved/${userId}`);

// ---------------- Events ----------------
export const getEvents = () => api.get('/events');
export const getPastEvents = () => api.get('/events/past');
export const getMyEvents = () => api.get('/events/my');
export const createEvent = (data) => api.post('/events', data);
export const registerForEvent = (id) => api.post(`/events/${id}/register`);
export const cancelEventRegistration = (id) => api.delete(`/events/${id}/register`);
export const getEventRegistrations = (id) => api.get(`/events/${id}/registrations`);
export const deleteEvent = (id) => api.delete(`/events/${id}`);

// ---------------- Notifications ----------------
export const getNotifications = (unreadOnly = false) =>
  api.get('/notifications/me', { params: unreadOnly ? { unreadOnly: true } : {} });
export const getUnreadCount = () => api.get('/notifications/unread-count');
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.put('/notifications/read-all');

// ---------------- Admin ----------------
export const adminStats = () => api.get('/admin/stats');
export const adminUsers = () => api.get('/admin/users');
export const adminVerifyUser = (id, verified) => api.put(`/admin/users/${id}/verify`, null, { params: { verified } });
export const adminPosts = (page = 0, size = 100) => api.get('/admin/posts', { params: { page, size } });
export const adminDeletePost = (id) => api.delete(`/admin/posts/${id}`);
export const adminAudit = () => api.get('/admin/audit');
