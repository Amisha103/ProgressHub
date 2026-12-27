import { useEffect, useState } from 'react'
import api from '../../services/api'

function CalendarCard() {
  const [connected, setConnected] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(() => {
    const result = new URLSearchParams(window.location.search).get('calendar')
    if (result === 'connected') return 'Google Calendar connected.'
    if (result === 'error') return 'Could not connect Google Calendar.'
    return ''
  })

  useEffect(() => {
    api.get('/calendar/status')
      .then((response) => setConnected(response.data.connected))
      .catch(() => setMessage('Unable to check your calendar connection.'))
  }, [])

  const run = async (action) => {
    try {
      setBusy(true)
      setMessage('')
      await action()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Google Calendar request failed.')
    } finally {
      setBusy(false)
    }
  }

  const connect = () => run(async () => {
    const response = await api.post('/calendar/connect')
    window.location.assign(response.data.authorizationUrl)
  })

  const sync = () => run(async () => {
    const response = await api.post('/calendar/sync')
    setMessage(`${response.data.synced} schedules synced.`)
  })

  return (
    <section className="settings-card">
      <div className="settings-card-heading">
        <div>
          <h3>Google Calendar</h3>
          <p>Add your upcoming schedules to your calendar.</p>
        </div>
      </div>
      <div className="settings-name-row">
        <button type="button" onClick={connect} disabled={busy}>
          {connected ? 'Reconnect' : 'Connect Google Calendar'}
        </button>
        {connected && (
          <button type="button" onClick={sync} disabled={busy}>
            {busy ? 'Please wait...' : 'Sync schedules'}
          </button>
        )}
      </div>
      {message && <p className="settings-name-message" role="status">{message}</p>}
    </section>
  )
}

export default CalendarCard
