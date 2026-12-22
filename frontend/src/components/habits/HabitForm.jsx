import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

const weekdays = [
  { label: 'Mon', value: 'MONDAY' },
  { label: 'Tue', value: 'TUESDAY' },
  { label: 'Wed', value: 'WEDNESDAY' },
  { label: 'Thu', value: 'THURSDAY' },
  { label: 'Fri', value: 'FRIDAY' },
  { label: 'Sat', value: 'SATURDAY' },
  { label: 'Sun', value: 'SUNDAY' },
]

const defaultDays = weekdays.map((day) => day.value)

const dayNumberToName = {
  1: 'MONDAY',
  2: 'TUESDAY',
  3: 'WEDNESDAY',
  4: 'THURSDAY',
  5: 'FRIDAY',
  6: 'SATURDAY',
  7: 'SUNDAY',
}

function getTodayDate() {
  const today = new Date()

  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function HabitForm({ initialData, categories = [], onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    startDate: getTodayDate(),
    endDate: '',
    startTime: '',
    reminderMinutesBefore: '',
    scheduledDays: defaultDays,
  })

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        categoryId: initialData.categoryId || '',
        startDate: getTodayDate(),
        endDate: initialData.endDate || '',
        startTime: initialData.startTime?.slice(0, 5) || '',
        reminderMinutesBefore: initialData.reminderMinutesBefore ?? '',
        scheduledDays: initialData.recurrenceDays?.length
          ? initialData.recurrenceDays
              .map((day) => dayNumberToName[Number(day)])
              .filter(Boolean)
          : defaultDays,
      })
    } else {
      setFormData({
        title: '',
        description: '',
        categoryId: '',
        startDate: getTodayDate(),
        endDate: '',
        startTime: '',
        reminderMinutesBefore: '',
        scheduledDays: defaultDays,
      })
    }
  }, [initialData])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) {
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, saving])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const toggleDay = (day) => {
    setFormData((previous) => ({
      ...previous,
      scheduledDays: previous.scheduledDays.includes(day)
        ? previous.scheduledDays.filter((item) => item !== day)
        : [...previous.scheduledDays, day],
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (formData.scheduledDays.length === 0) {
      setError('Please select at least one day for this habit.')
      return
    }

    const today = getTodayDate()

    if (formData.endDate && formData.endDate < today) {
      setError('End date cannot be before today.')
      return
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      categoryId: formData.categoryId || null,
      startDate: initialData?.startDate || today,
durationMinutes: initialData?.durationMinutes ?? null,
icon: initialData?.icon ?? null,
color: initialData?.color ?? null,
      endDate: formData.endDate || null,
      startTime: formData.startTime || null,
      reminderMinutesBefore:
        formData.reminderMinutesBefore !== '' &&
        formData.reminderMinutesBefore !== null
          ? Number(formData.reminderMinutesBefore)
          : null,
      scheduledDays: formData.scheduledDays,
    }

    try {
      setSaving(true)
      await onSubmit(payload)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save this habit. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="habit-form-overlay"
      onClick={() => {
        if (!saving) onClose?.()
      }}
    >
      <div
        className="habit-form-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="habit-form-header">
          <div>
            <h2>{initialData ? 'Edit Habit' : 'Create a Habit'}</h2>
            <p>Small habits lead to big changes.</p>
          </div>

          <button
            type="button"
            className="habit-form-close"
            onClick={onClose}
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="habit-form-field">
            <label htmlFor="habit-title">Habit name</label>
            <input
              id="habit-title"
              name="title"
              type="text"
              placeholder="e.g. Read for 30 minutes"
              value={formData.title}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="habit-form-field">
            <label htmlFor="habit-description">Description</label>
            <textarea
              id="habit-description"
              name="description"
              placeholder="Describe your habit..."
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div className="habit-form-field">
            <label htmlFor="habit-category">Category</label>
            <select
              id="habit-category"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="habit-form-field">
            <label>Repeat on</label>
            <p>Select the days you want to practice this habit.</p>

            <div className="habit-weekday-selector">
              {weekdays.map((day) => {
                const selected = formData.scheduledDays.includes(day.value)

                return (
                  <button
                    key={day.value}
                    type="button"
                    className={`habit-weekday ${selected ? 'selected' : ''}`}
                    onClick={() => toggleDay(day.value)}
                    aria-pressed={selected}
                  >
                    {day.label}
                  </button>
                )
              })}
            </div>

            <p className="habit-schedule-hint">
              {formData.scheduledDays.length === 7
                ? 'Every day'
                : `${formData.scheduledDays.length} days selected`}
            </p>
          </div>

          <div className="habit-form-field">
            <label htmlFor="habit-end-date">End date (optional)</label>
            <input
              id="habit-end-date"
              name="endDate"
              type="date"
              value={formData.endDate}
              min={getTodayDate()}
              onChange={handleChange}
            />
          </div>

          <div className="habit-form-field">
            <label htmlFor="habit-start-time">Reminder time</label>
            <input
              id="habit-start-time"
              name="startTime"
              type="time"
              value={formData.startTime}
              onChange={handleChange}
            />
          </div>

          <div className="habit-form-field">
            <label htmlFor="habit-reminder">
              Reminder before (minutes)
            </label>
            <input
              id="habit-reminder"
              name="reminderMinutesBefore"
              type="number"
              min="0"
              max="32767"
              value={formData.reminderMinutesBefore}
              onChange={handleChange}
            />
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <div className="habit-form-actions">
            <button
              type="button"
              className="habit-cancel-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="habit-save-button"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : initialData
                  ? 'Save Changes'
                  : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default HabitForm