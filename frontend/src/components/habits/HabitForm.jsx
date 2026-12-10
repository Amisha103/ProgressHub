
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'

function HabitForm({ initialData, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    icon: '🎯',
    color: '#eef2ff',
  })

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || '',
        icon: initialData.icon || '🎯',
        color: initialData.color || '#eef2ff',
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

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!formData.name.trim()) return

    onSubmit({
      ...formData,
      name: formData.name.trim(),
    })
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
            <label htmlFor="habit-name">Habit name</label>

            <input
              id="habit-name"
              name="name"
              type="text"
              placeholder="e.g. Read for 30 minutes"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="habit-form-field">
            <label htmlFor="habit-category">Category</label>

            <input
              id="habit-category"
              name="category"
              type="text"
              placeholder="e.g. Health, Learning"
              value={formData.category}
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

          <div className="habit-form-actions">
            <button
              type="button"
              className="habit-cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="habit-save-button">
              {initialData ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default HabitForm
