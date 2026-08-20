import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { connectChat, sendChatMessage, disconnectChat } from '../ws.js';
import { getConversations, getMessages } from '../chatApi.js';

export default function ChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState(null);       // {userId, name, role, headline}
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);
  const bottomRef = useRef(null);

  const loadConversations = async () => {
    const res = await getConversations();
    setConversations(res.data);
  };

  useEffect(() => {
    loadConversations().finally(() => setLoading(false));
    const client = connectChat(user.id, (msg) => {
      setMessages(prev => [...prev, msg]);
      loadConversations();
    });
    // report connection state
    const check = setInterval(() => setWsConnected(!!client.connected), 1500);
    return () => { clearInterval(check); };
  }, []);

  useEffect(() => {
    if (active) {
      getMessages(active.userId).then(res => setMessages(res.data));
    }
  }, [active]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    const ok = sendChatMessage(user.id, active.userId, text.trim());
    if (ok) {
      setMessages(prev => [...prev, {
        id: Date.now(), senderId: user.id, receiverId: active.userId, content: text.trim(),
        read: true, createdAt: new Date().toISOString(),
      }]);
      loadConversations();
    }
    setText('');
  };

  const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="row">
      <div className="col-12">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="section-title mb-0">Private Chat</h4>
          <span className={`badge ${wsConnected ? 'bg-success' : 'bg-secondary'}`}>
            {wsConnected ? '● Connected (realtime)' : '○ Connecting…'}
          </span>
        </div>

        <div className="card shadow-sm chat-pane">
          <div className="row g-0 h-100">
            <div className="col-md-4 border-end">
              <div className="p-2 fw-semibold text-muted small text-uppercase">Conversations</div>
              <div className="overflow-auto" style={{ maxHeight: 'calc(100vh - 260px)' }}>
                {loading && <div className="text-center py-4"><div className="spinner-border spinner-border-sm" /></div>}
                {!loading && conversations.length === 0 && (
                  <div className="p-3 text-muted small">
                    No conversations yet. Find alumni in the <a href="/directory">directory</a> and send a connection request to start chatting.
                  </div>
                )}
                {conversations.map(c => (
                  <button key={c.userId}
                          className={`list-group-item list-group-item-action border-0 ${active?.userId === c.userId ? 'bg-light' : ''}`}
                          onClick={() => setActive(c)}>
                    <div className="d-flex align-items-center">
                      <span className="avatar-circle me-2">{c.name?.charAt(0)}</span>
                      <div className="flex-grow-1 text-start">
                        <div className="fw-semibold small">{c.name}
                          {c.unreadCount > 0 && <span className="badge bg-danger ms-2">{c.unreadCount}</span>}
                        </div>
                        <div className="text-muted small text-truncate">{c.lastMessage}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="col-md-8 d-flex flex-column">
              {!active ? (
                <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                  Select a conversation to start chatting
                </div>
              ) : (
                <>
                  <div className="p-2 border-bottom d-flex align-items-center">
                    <span className="avatar-circle me-2" style={{ width: 34, height: 34, fontSize: '.9rem' }}>
                      {active.name?.charAt(0)}
                    </span>
                    <div>
                      <div className="fw-semibold small">{active.name}</div>
                      <div className="text-muted small">{active.headline}</div>
                    </div>
                  </div>
                  <div className="chat-messages flex-grow-1">
                    {messages.map(m => (
                      <div key={m.id} className={`chat-bubble ${m.senderId === user.id ? 'mine' : 'theirs'}`}>
                        {m.content}
                        <span className="chat-time">{time(m.createdAt)}</span>
                      </div>
                    ))}
                    <div ref={bottomRef} />
                  </div>
                  <form onSubmit={send} className="p-2 d-flex gap-2 border-top">
                    <input className="form-control" placeholder="Type a message…"
                           value={text} onChange={e => setText(e.target.value)} />
                    <button className="btn btn-alumora" disabled={!text.trim()}>Send</button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
