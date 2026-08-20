import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

// Real-time chat client. Connects straight to the chat-service WebSocket
// (port 8085) because the browser must speak WS/STOMP, not HTTP.
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8085';

let client = null;
let subscribedTopic = null;

export function connectChat(userId, onMessage) {
  if (client && client.connected) return client;

  client = new Client({
    webSocketFactory: () => new SockJS(`${WS_URL}/ws`),
    reconnectDelay: 3000,
    debug: () => {},
    onConnect: () => {
      const topic = `/topic/chat.${userId}`;
      if (subscribedTopic !== topic) {
        client.subscribe(topic, frame => {
          try {
            onMessage(JSON.parse(frame.body));
          } catch (e) { /* ignore malformed frames */ }
        });
        subscribedTopic = topic;
      }
    },
  });
  client.activate();
  return client;
}

export function sendChatMessage(senderId, receiverId, content) {
  if (client && client.connected) {
    client.publish({
      destination: '/app/chat.send',
      body: JSON.stringify({ senderId, receiverId, content }),
    });
    return true;
  }
  return false;
}

export function disconnectChat() {
  if (client) {
    client.deactivate();
    client = null;
    subscribedTopic = null;
  }
}
