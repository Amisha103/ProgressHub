import { useEffect, useRef, useState } from 'react'
import { MoreVertical } from 'lucide-react'

const weekdays = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
]

function HabitCard({ habit, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const scheduledDays = habit.recurrenceDays || []

  const selectedDays = weekdays.filter((day) =>
    scheduledDays.includes(day.value)
  )

  return (
    <article className="habit-card habit-card-compact">
      <div className="habit-compact-content">
        <h3 className="habit-title">{habit.title}</h3>

        <div className="habit-schedule-days">
          {selectedDays.length === 7 ? (
            <span className="habit-everyday-label">Every day</span>
          ) : selectedDays.length > 0 ? (
            selectedDays.map((day) => (
              <span className="habit-day-chip" key={day.value}>
                {day.label}
              </span>
            ))
          ) : (
            <span className="habit-no-days">
              No days scheduled
            </span>
          )}
        </div>
      </div>

      <div className="habit-menu-wrapper" ref={menuRef}>
        <button
          type="button"
          className="habit-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Habit options"
          aria-expanded={menuOpen}
        >
          <MoreVertical size={19} />
        </button>

        {menuOpen && (
          <div className="habit-menu">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                onEdit?.(habit)
              }}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                onDelete?.(habit.id)
              }}
            >
              Archive
            </button>
          </div>
        )}
      </div>
    </article>
  )
}

export default HabitCard