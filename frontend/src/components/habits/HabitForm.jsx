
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

function HabitForm({ initialData, categories = [], onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryId: '',
    icon: '🎯',
    color: '#eef2ff',
    startDate: new Date().toLocaleDateString('en-CA'),
    endDate: '',
    startTime: '',
    durationMinutes: '',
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
        icon: initialData.icon || '🎯',
        color: initialData.color || '#eef2ff',
        startDate: initialData.startDate || new Date().toLocaleDateString('en-CA'),
        endDate: initialData.endDate || '',
        startTime: initialData.startTime?.slice(0, 5) || '',
        durationMinutes: initialData.durationMinutes ?? '',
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
        icon: '🎯',
        color: '#eef2ff',
        startDate: new Date().toLocaleDateString('en-CA'),
        endDate: '',
        startTime: '',
        durationMinutes: '',
        reminderMinutesBefore: '',
        scheduledDays: defaultDays,
      })
    }
  }, [initialData])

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

    if (formData.endDate && formData.endDate < formData.startDate) {
      setError('End date cannot be before the start date.')
      return
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      categoryId: formData.categoryId || null,
      icon: formData.icon || null,
      color: formData.color || null,
      startDate: formData.startDate || null,
      endDate: formData.endDate || null,
      startTime: formData.startTime || null,
      durationMinutes: formData.durationMinutes
        ? Number(formData.durationMinutes)
        : null,
      reminderMinutesBefore: formData.reminderMinutesBefore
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
    <div className="habit-form-overlay">
      <div className="habit-form-card">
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

          <div className="habit-form-row">
            <div className="habit-form-field">
              <label htmlFor="habit-start-date">Start date</label>
              <input
                id="habit-start-date"
                name="startDate"
                type="date"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="habit-form-field">
              <label htmlFor="habit-end-date">End date (optional)</label>
              <input
                id="habit-end-date"
                name="endDate"
                type="date"
                value={formData.endDate}
                min={formData.startDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="habit-form-row">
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
              <label htmlFor="habit-duration">Duration (minutes)</label>
              <input
                id="habit-duration"
                name="durationMinutes"
                type="number"
                min="1"
                value={formData.durationMinutes}
                onChange={handleChange}
              />
            </div>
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

          <div className="habit-form-row">
            <div className="habit-form-field">
              <label htmlFor="habit-icon">Icon (emoji)</label>
              <input
                id="habit-icon"
                name="icon"
                type="text"
                value={formData.icon}
                onChange={handleChange}
              />
            </div>

            <div className="habit-form-field">
              <label htmlFor="habit-color">Card color</label>
              <input
                id="habit-color"
                name="color"
                type="color"
                value={formData.color}
                onChange={handleChange}
              />
            </div>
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
