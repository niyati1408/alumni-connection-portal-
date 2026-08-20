import axios from 'axios';

// Chat history/conversations are plain HTTP calls to the chat-service.
const chatApi = axios.create({ baseURL: 'http://localhost:8085/api/chats' });

chatApi.interceptors.request.use(config => {
  const token = localStorage.getItem('alumora_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getConversations = () => chatApi.get('/conversations');
export const getMessages = (otherUserId) => chatApi.get(`/messages/${otherUserId}`);
export const sendMessageRest = (senderId, receiverId, content) =>
  chatApi.post('/send', { senderId, receiverId, content });
