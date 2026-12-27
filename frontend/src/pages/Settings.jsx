import { useState } from 'react'
import { User, Bell, Palette, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import CategoryManager from '../components/settings/CategoryManager'
import api from '../services/api'
import '../styles/settings.css'
import CalendarCard from "../components/settings/CalendarCard";
import { remindersOn, setReminders } from '../hooks/useReminders'
function Settings() {
  const { user, updateUser } = useAuth()
  const { theme, setTheme } = useTheme()
 const [notifications, setNotifications] = useState(remindersOn)
  const [name, setName] = useState(user?.name || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const handleSaveName = async (event) => {
    event.preventDefault()
    try {
      setSaving(true)
      setMessage('')
      const response = await api.put('/users/profile', { name: name.trim() })
      updateUser(response.data)
      setMessage('Name updated.')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to update your name.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="settings-page">
      <div className="settings-page-header">
        <h2>Settings</h2>
        <p>Manage your account and preferences.</p>
      </div>

      <section className="settings-card">
        <div className="settings-card-heading">
          <User size={20} />
          <div>
            <h3>Profile Information</h3>
            <p>Your account details.</p>
          </div>
        </div>
        <div className="settings-profile">
          <div className="settings-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <strong>{user?.name || 'User'}</strong>
            <p>{user?.email || ''}</p>
          </div>
        </div>
        <form className="settings-name-form" onSubmit={handleSaveName}>
          <label htmlFor="profile-name">Display name</label>
          <div className="settings-name-row">
            <input
              id="profile-name"
              value={name}
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
            />
            <button
              type="submit"
              disabled={saving || !name.trim() || name.trim() === user?.name}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
          {message && (
            <p className="settings-name-message" role="status">{message}</p>
          )}
        </form>
      </section>

      <CategoryManager />
<CalendarCard />
      <section className="settings-card">
        <div className="settings-card-heading">
          <Palette size={20} />
          <div>
            <h3>Appearance</h3>
            <p>Choose your preferred theme.</p>
          </div>
        </div>
        <div className="settings-option">
          <div>
            <strong>Theme</strong>
            <p>Switch between light and dark mode.</p>
          </div>
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <Bell size={20} />
          <div>
            <h3>Notifications</h3>
            <p>Manage your notification preferences.</p>
          </div>
        </div>
        <div className="settings-option">
          <div>
            <strong>Enable notifications</strong>
            <p>Receive reminders about your daily tasks.</p>
          </div>
          <label className="settings-switch">
            <input
              type="checkbox"
              checked={notifications}
              onChange={async (event) =>
  setNotifications(await setReminders(event.target.checked))}
            />
            <span />
          </label>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <Shield size={20} />
          <div>
            <h3>Account & Privacy</h3>
            <p>Your account security and privacy settings.</p>
          </div>
        </div>
        <p className="settings-note">
          Your account is protected by ProgressHub authentication.
        </p>
      </section>
    </div>
  )
}

export default Settings