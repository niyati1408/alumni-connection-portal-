import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { chatApi } from '../api/chatApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useChatSocket } from '../hooks/useChatSocket'
import ConnectionPartyInfo from '../components/ConnectionPartyInfo'
import Button from '../components/ui/Button'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatDateHeader(iso) {
  const d = new Date(iso)
  const today = new Date()
  if (d.toDateString() === today.toDateString()) return 'Today'
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ChatPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()

  const [conversations, setConversations] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selected, setSelected] = useState(null) // { id, otherUserId, otherUserRole }
  const [messages, setMessages] = useState([])
  const [messagesPage, setMessagesPage] = useState(0)
  const [hasMoreMessages, setHasMoreMessages] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState(null)
  const [isLoadingConversations, setIsLoadingConversations] = useState(true)
  const scrollRef = useRef(null)

  const loadConversations = useCallback(() => {
    setIsLoadingConversations(true)
    chatApi
      .listConversations({ size: 50 })
      .then((data) => setConversations(data.content || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoadingConversations(false))
  }, [])

  useEffect(loadConversations, [loadConversations])

  // Deep-link from a "Message" button: ?with=<userId>&role=<ROLE>
  useEffect(() => {
    const withUserId = searchParams.get('with')
    const role = searchParams.get('role')
    if (!withUserId || !role) return

    chatApi
      .startConversation({ recipientId: Number(withUserId), recipientRole: role })
      .then((conversation) => {
        setSelected({
          id: conversation.id,
          otherUserId: conversation.otherUserId,
          otherUserRole: conversation.otherUserRole,
        })
        loadConversations()
      })
      .catch((err) => setError(extractErrorMessage(err)))
  }, [searchParams, loadConversations])

  const openConversation = (conversation) => {
    setSelected({
      id: conversation.id,
      otherUserId: conversation.otherUserId,
      otherUserRole: conversation.otherUserRole,
    })
  }

  useEffect(() => {
    if (!selected) return
    setMessages([])
    setMessagesPage(0)
    chatApi
      .listMessages(selected.id, { page: 0, size: 30 })
      .then((data) => {
        setMessages([...(data.content || [])].reverse())
        setHasMoreMessages(!data.last)
      })
      .catch((err) => setError(extractErrorMessage(err)))

    chatApi.markRead(selected.id).catch(() => {})
  }, [selected])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const loadOlderMessages = () => {
    const nextPage = messagesPage + 1
    chatApi.listMessages(selected.id, { page: nextPage, size: 30 }).then((data) => {
      setMessages((prev) => [...[...(data.content || [])].reverse(), ...prev])
      setHasMoreMessages(!data.last)
      setMessagesPage(nextPage)
    })
  }

  const { connected, sendMessage } = useChatSocket({
    onMessage: (message) => {
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c.id === message.conversationId)
        if (idx === -1) {
          loadConversations()
          return prev
        }
        const updated = [...prev]
        const [conv] = updated.splice(idx, 1)
        return [{ ...conv, lastMessageAt: message.sentAt }, ...updated]
      })

      setSelected((current) => {
        if (current && current.id === message.conversationId) {
          setMessages((prev) => [...prev, message])
          if (message.senderId !== user?.id) {
            chatApi.markRead(message.conversationId).catch(() => {})
          }
        }
        return current
      })
    },
    onError: (message) => setError(message),
  })

  const handleSend = (e) => {
    e.preventDefault()
    if (!draft.trim() || !selected) return
    setError(null)
    const sent = sendMessage(selected.otherUserId, selected.otherUserRole, draft.trim())
    if (sent) {
      setDraft('')
    }
  }

  const filteredConversations = conversations.filter((c) => true)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-bg py-4 sm:py-6">
      <div className="mx-auto max-w-7xl h-[calc(100vh-6rem)] px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-4">
        {/* Left Pane: Conversation List */}
        <aside className="w-full md:w-80 lg:w-96 flex flex-col rounded-3xl border border-border/80 bg-surface shadow-md overflow-hidden shrink-0">
          {/* Header */}
          <div className="p-4 border-b border-border/80 flex items-center justify-between bg-surface-alt/40">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-text font-serif">Messages</h1>
              <span
                className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                  connected
                    ? 'bg-success-light text-success border-success/20'
                    : 'bg-warning-light text-warning border-warning/20'
                }`}
                title={connected ? 'Real-time sync active' : 'Connecting to chat server...'}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-success' : 'bg-warning'}`} />
                {connected ? 'Live' : 'Connecting'}
              </span>
            </div>
          </div>

          {/* Conversation Stream */}
          <div className="flex-1 overflow-y-auto divide-y divide-border/60">
            {isLoadingConversations ? (
              <div className="p-4 flex flex-col gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-alt" />
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-text-muted">
                <span className="text-2xl block mb-2">💬</span>
                <p className="font-semibold text-text">No active chats yet</p>
                <p className="mt-1 text-text-subtle">
                  Connect with Vidyapith alumni or students to start messaging.
                </p>
                <Button as={Link} to="/connections" size="xs" variant="outline" className="mt-4">
                  View Connections
                </Button>
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = selected?.id === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => openConversation(c)}
                    className={`w-full p-3.5 text-left transition-colors flex items-center justify-between gap-3 cursor-pointer hover:bg-surface-alt/70 ${
                      isSelected ? 'bg-primary-subtle/50 border-l-4 border-l-primary' : ''
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <ConnectionPartyInfo userId={c.otherUserId} role={c.otherUserRole} size="sm" />
                      {c.lastMessageAt && (
                        <p className="text-[10px] text-text-subtle mt-1 pl-11">
                          {formatTime(c.lastMessageAt)}
                        </p>
                      )}
                    </div>
                    {c.unreadCount > 0 && (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white shadow-2xs">
                        {c.unreadCount}
                      </span>
                    )}
                  </button>
                )
              })
            )}
          </div>
        </aside>

        {/* Right Pane: Active Chat Window */}
        <section className="flex-1 flex flex-col rounded-3xl border border-border/80 bg-surface shadow-md overflow-hidden min-h-[400px]">
          {error && (
            <div role="alert" className="border-b border-border bg-error-light px-4 py-2.5 text-xs text-error flex items-center justify-between gap-2 animate-fadeIn">
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-error/70 hover:text-error text-xs font-bold px-1.5 py-0.5 rounded hover:bg-error/10 cursor-pointer transition-colors"
                aria-label="Dismiss error"
              >
                ✕
              </button>
            </div>
          )}

          {!selected ? (
            <div className="flex-1 flex items-center justify-center p-8 text-center bg-heritage-pattern">
              <div className="max-w-sm">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-subtle text-2xl text-primary mx-auto mb-4 shadow-xs">
                  ✉️
                </div>
                <h2 className="text-lg font-bold text-text font-serif">Vidyapith Direct Messaging</h2>
                <p className="mt-1.5 text-xs text-text-muted leading-relaxed">
                  Select a conversation from the sidebar to chat with connected students or alumni.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Active Conversation Header */}
              <div className="px-6 py-3.5 border-b border-border/80 bg-surface-alt/40 flex items-center justify-between">
                <ConnectionPartyInfo
                  userId={selected.otherUserId}
                  role={selected.otherUserRole}
                  size="md"
                />

                <div className="flex items-center gap-2">
                  {selected.otherUserRole === 'ALUMNI' && (
                    <Button
                      as={Link}
                      to={`/alumni/${selected.otherUserId}`}
                      variant="ghost"
                      size="xs"
                    >
                      View Profile →
                    </Button>
                  )}
                </div>
              </div>

              {/* Messages Stream */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-3 bg-bg/50">
                {hasMoreMessages && (
                  <div className="text-center py-2">
                    <Button variant="ghost" size="xs" onClick={loadOlderMessages}>
                      ↑ Load older messages
                    </Button>
                  </div>
                )}

                {messages.length === 0 ? (
                  <div className="py-12 text-center text-xs text-text-muted">
                    <span className="text-2xl block mb-1">👋</span>
                    <p className="font-semibold text-text">Say hello to start the conversation!</p>
                    <p className="text-[11px] text-text-subtle">Messages are encrypted and delivered in real-time.</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMine = m.senderId === user?.id
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[75%] sm:max-w-[65%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm shadow-2xs leading-relaxed ${
                            isMine
                              ? 'bg-primary text-white rounded-br-xs'
                              : 'bg-surface text-text border border-border/80 rounded-bl-xs'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{m.content}</p>
                          <p
                            className={`mt-1 text-[10px] text-right ${
                              isMine ? 'text-white/70' : 'text-text-subtle'
                            }`}
                          >
                            {formatTime(m.sentAt)}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-border/80 bg-surface flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={connected ? "Type a message to your connection..." : "Connecting to chat server..."}
                  maxLength={4000}
                  className="flex-1 rounded-xl border border-border/80 bg-surface-alt/40 px-4 py-2.5 text-xs sm:text-sm text-text placeholder:text-text-subtle/60 focus:border-primary focus-visible:outline-2 focus-visible:outline-primary"
                />
                <Button
                  type="submit"
                  size="md"
                  disabled={!draft.trim() || !connected}
                  className="shadow-xs"
                  title={!connected ? 'Connecting to chat server...' : 'Send message'}
                >
                  Send
                </Button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
