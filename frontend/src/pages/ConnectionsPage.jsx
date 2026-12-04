import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { connectionApi } from '../api/connectionApi'
import { extractErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Button from '../components/ui/Button'
import ConnectionPartyInfo from '../components/ConnectionPartyInfo'
import Tabs from '../components/ui/Tabs'
import EmptyState from '../components/ui/EmptyState'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import SearchBar from '../components/ui/SearchBar'

export default function ConnectionsPage() {
  const { user } = useAuth()
  const toast = useToast()

  const [tab, setTab] = useState('received') // 'received' | 'sent' | 'connections'
  const [items, setItems] = useState([])
  const [counts, setCounts] = useState({ received: 0, sent: 0, connections: 0 })
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const loadCounts = () => {
    Promise.allSettled([
      connectionApi.listReceived('PENDING', { size: 1 }),
      connectionApi.listSent('PENDING', { size: 1 }),
      connectionApi.listConnections({ size: 1 }),
    ]).then(([rec, sent, conn]) => {
      setCounts({
        received: rec.status === 'fulfilled' ? rec.value.totalElements || 0 : 0,
        sent: sent.status === 'fulfilled' ? sent.value.totalElements || 0 : 0,
        connections: conn.status === 'fulfilled' ? conn.value.totalElements || 0 : 0,
      })
    })
  }

  const load = () => {
    setIsLoading(true)
    setError(null)
    const request =
      tab === 'received'
        ? connectionApi.listReceived('PENDING', { size: 50 })
        : tab === 'sent'
        ? connectionApi.listSent('PENDING', { size: 50 })
        : connectionApi.listConnections({ size: 50 })

    request
      .then((data) => {
        setItems(data.content || [])
        loadCounts()
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }

  useEffect(load, [tab])

  const runAction = async (id, fn, successMessage) => {
    setBusyId(id)
    setError(null)
    try {
      await fn()
      if (successMessage) toast.success(successMessage)
      load()
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setBusyId(null)
    }
  }

  const tabs = [
    { id: 'received', label: 'Received Requests', icon: '📥', count: counts.received },
    { id: 'sent', label: 'Sent Requests', icon: '📤', count: counts.sent },
    { id: 'connections', label: 'My Connections', icon: '👥', count: counts.connections },
  ]

  return (
    <div className="min-h-screen bg-bg py-8 sm:py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Badge variant="primary" size="sm">Vidyapith Network</Badge>
              <span className="text-xs font-semibold text-text-muted">
                {counts.connections} Active Connections
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary font-serif">
              Connections &amp; Requests
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-muted">
              Manage your network relationships, review incoming requests, and connect with peers.
            </p>
          </div>

          <Button as={Link} to="/alumni" size="sm" variant="outline">
            + Discover Alumni
          </Button>
        </div>

        {/* Tab Selection */}
        <div className="mt-6 flex justify-center sm:justify-start">
          <Tabs tabs={tabs} activeTab={tab} onChange={setTab} variant="pills" />
        </div>

        {error && (
          <div role="alert" className="mt-6 rounded-xl bg-error-light p-4 text-xs font-medium text-error border border-error/20">
            {error}
          </div>
        )}

        {/* List Content */}
        <div className="mt-6">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-alt" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={tab === 'received' ? '📥' : tab === 'sent' ? '📤' : '👥'}
              title={
                tab === 'received'
                  ? 'No pending requests received'
                  : tab === 'sent'
                  ? 'No pending requests sent'
                  : "You haven't connected with anyone yet"
              }
              description={
                tab === 'received'
                  ? 'When students or alumni send you a connection request, it will appear here.'
                  : tab === 'sent'
                  ? "Explore the Alumni Directory to find seniors, mentors, or batchmates to connect with."
                  : 'Start building your professional network by discovering Vidyapith alumni and students.'
              }
              actionLabel={tab === 'connections' || tab === 'sent' ? 'Explore Directory' : undefined}
              onAction={() => (window.location.href = '/alumni')}
              className="mt-6"
            />
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((c) => {
                const isReceived = tab === 'received'
                const isSent = tab === 'sent'
                const otherUserId = c.requesterId === user?.id ? c.receiverId : c.requesterId
                const otherRole = c.requesterId === user?.id ? c.receiverRole : c.requesterRole

                return (
                  <div
                    key={c.id}
                    className="p-4 sm:p-5 rounded-2xl border border-border/80 bg-surface shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all hover:border-border-strong"
                  >
                    <div className="flex-1">
                      <ConnectionPartyInfo userId={otherUserId} role={otherRole} />
                      {c.message && (
                        <p className="mt-2 text-xs italic text-text-muted bg-surface-alt/60 p-2.5 rounded-xl border border-border-subtle max-w-lg">
                          "{c.message}"
                        </p>
                      )}
                      <p className="text-[10px] text-text-subtle mt-1.5">
                        Requested {new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isReceived && (
                        <>
                          <Button
                            size="sm"
                            variant="primary"
                            loading={busyId === c.id}
                            disabled={busyId === c.id}
                            onClick={() =>
                              runAction(c.id, () => connectionApi.accept(c.id), 'Connection accepted!')
                            }
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busyId === c.id}
                            onClick={() =>
                              runAction(c.id, () => connectionApi.reject(c.id), 'Request declined')
                            }
                          >
                            Decline
                          </Button>
                        </>
                      )}

                      {isSent && (
                        <Button
                          size="sm"
                          variant="outline"
                          loading={busyId === c.id}
                          disabled={busyId === c.id}
                          onClick={() =>
                            runAction(c.id, () => connectionApi.cancel(c.id), 'Request cancelled')
                          }
                        >
                          Cancel Request
                        </Button>
                      )}

                      {tab === 'connections' && (
                        <>
                          <Button
                            as={Link}
                            to={`/chat?with=${otherUserId}&role=${otherRole}`}
                            size="sm"
                            variant="primary"
                          >
                            💬 Message
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busyId === c.id}
                            onClick={() => {
                              if (window.confirm('Are you sure you want to remove this connection?')) {
                                runAction(c.id, () => connectionApi.remove(c.id), 'Connection removed')
                              }
                            }}
                          >
                            Remove
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
