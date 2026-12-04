import { useEffect, useRef, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { getAccessToken } from '../api/client'

const SOCKJS_URL = import.meta.env.VITE_CHAT_SOCKJS_URL || 'http://localhost:8080/ws/chat'

/**
 * Owns the STOMP-over-SockJS connection for the chat page. Auth happens at
 * the STOMP CONNECT frame (not the SockJS handshake) via connectHeaders,
 * matching chat-service's JwtChannelInterceptor. Auto-reconnects on drop.
 */
export function useChatSocket({ onMessage, onError }) {
  const [connected, setConnected] = useState(false)
  const clientRef = useRef(null)
  const onMessageRef = useRef(onMessage)
  const onErrorRef = useRef(onError)
  onMessageRef.current = onMessage
  onErrorRef.current = onError

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(SOCKJS_URL),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      beforeConnect: () => {
        // Re-read the token on every (re)connect attempt so a refreshed token is picked up.
        client.connectHeaders = { Authorization: `Bearer ${getAccessToken() ?? ''}` }
      },
      onConnect: () => {
        setConnected(true)
        client.subscribe('/user/queue/messages', (frame) => {
          onMessageRef.current?.(JSON.parse(frame.body))
        })
        client.subscribe('/user/queue/errors', (frame) => {
          onErrorRef.current?.(JSON.parse(frame.body)?.error ?? 'Something went wrong')
        })
      },
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      onStompError: (frame) => {
        const msg = frame.headers?.message || frame.body || 'Connection error with chat server'
        onErrorRef.current?.(msg)
      },
    })

    clientRef.current = client
    client.activate()

    return () => {
      client.deactivate()
    }
  }, [])

  const sendMessage = (recipientId, recipientRole, content) => {
    if (!clientRef.current || !clientRef.current.connected) {
      onErrorRef.current?.('Chat connection is offline. Please wait a moment or refresh the page.')
      return false
    }
    try {
      clientRef.current.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({ recipientId, recipientRole, content }),
      })
      return true
    } catch (err) {
      onErrorRef.current?.(err.message || 'Failed to send message. Please try again.')
      return false
    }
  }

  return { connected, sendMessage }
}
