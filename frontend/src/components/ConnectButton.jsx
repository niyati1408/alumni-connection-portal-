import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { connectionApi } from '../api/connectionApi'
import { extractErrorMessage } from '../api/client'
import { useToast } from '../context/ToastContext'
import Button from './ui/Button'
import Modal from './ui/Modal'

export default function ConnectButton({ userId, role, size = 'sm', onStatusChange }) {
  const [state, setState] = useState({ status: 'LOADING', connectionId: null })
  const [showModal, setShowModal] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(null)
  const [isBusy, setIsBusy] = useState(false)
  const toast = useToast()

  const load = (isUserAction = false) => {
    connectionApi
      .getStatus(userId)
      .then((data) => {
        setState({ status: data.status, connectionId: data.connectionId })
        if (isUserAction) {
          onStatusChange?.(data.status)
        }
      })
      .catch(() => {
        setState({ status: 'NONE', connectionId: null })
        if (isUserAction) {
          onStatusChange?.('NONE')
        }
      })
  }

  useEffect(() => {
    load(false)
  }, [userId])

  const runAction = async (fn, successMsg) => {
    setError(null)
    setIsBusy(true)
    try {
      await fn()
      if (successMsg) toast.success(successMsg)
      load(true)
    } catch (err) {
      const msg = extractErrorMessage(err)
      setError(msg)
      toast.error(msg)
    } finally {
      setIsBusy(false)
    }
  }

  const sendRequest = () =>
    runAction(async () => {
      await connectionApi.sendRequest({
        receiverId: Number(userId),
        receiverRole: role,
        message: message.trim() || null,
      })
      setShowModal(false)
      setMessage('')
    }, 'Connection request sent!')

  if (state.status === 'LOADING') {
    return <div className="h-8 w-24 animate-pulse rounded-lg bg-surface-alt" aria-hidden="true" />
  }

  if (state.status === 'ACCEPTED') {
    return (
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-light px-2.5 py-1 text-xs font-bold text-success border border-success/20">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Connected
        </span>
        <Button as={Link} to={`/chat?with=${userId}&role=${role}`} size={size} variant="outline">
          Message
        </Button>
      </div>
    )
  }

  if (state.status === 'PENDING_SENT') {
    return (
      <Button
        size={size}
        variant="outline"
        disabled={isBusy}
        loading={isBusy}
        onClick={() => runAction(() => connectionApi.cancel(state.connectionId), 'Request cancelled')}
      >
        Cancel Request
      </Button>
    )
  }

  if (state.status === 'PENDING_RECEIVED') {
    return (
      <div className="flex items-center gap-1.5">
        <Button
          size={size}
          variant="primary"
          disabled={isBusy}
          loading={isBusy}
          onClick={() => runAction(() => connectionApi.accept(state.connectionId), 'Connection accepted!')}
        >
          Accept
        </Button>
        <Button
          size={size}
          variant="ghost"
          disabled={isBusy}
          onClick={() => runAction(() => connectionApi.reject(state.connectionId), 'Request declined')}
        >
          Decline
        </Button>
      </div>
    )
  }

  // NONE
  return (
    <>
      <Button
        size={size}
        variant="primary"
        onClick={() => setShowModal(true)}
      >
        + Connect
      </Button>

      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Send Connection Request"
          description="Introduce yourself with a personal note to build a meaningful connection."
        >
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="connect-note" className="block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5">
                Add a personal note (optional)
              </label>
              <textarea
                id="connect-note"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="e.g. Hi! I'm a 3rd year student in Computer Science interested in your career journey..."
                className="w-full rounded-xl border border-border/80 bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-subtle/60 focus:border-primary focus-visible:outline-2 focus-visible:outline-primary"
              />
              <span className="text-[11px] text-text-subtle text-right block mt-1">
                {message.length}/500
              </span>
            </div>

            {error && (
              <p role="alert" className="text-xs text-error bg-error-light/50 p-2.5 rounded-lg border border-error/20">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
              <Button variant="ghost" size="sm" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button size="sm" disabled={isBusy} loading={isBusy} onClick={sendRequest}>
                Send Request
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
