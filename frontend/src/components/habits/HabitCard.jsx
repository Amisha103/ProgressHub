
import { useState } from 'react'
import { Flame, MoreVertical } from 'lucide-react'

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

  const scheduledDays = habit.recurrenceDays || []

  const selectedDays = weekdays.filter((day) =>
    scheduledDays.includes(day.value)
  )

  return (
    <article className="habit-card">
      <div className="habit-card-top">
        <div
          className="habit-icon"
          style={{ background: habit.color || '#eef2ff' }}
        >
          {habit.icon || '🎯'}
        </div>

        <div className="habit-menu-wrapper">
          <button
            className="habit-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Habit options"
          >
            <MoreVertical size={19} />
          </button>

          {menuOpen && (
            <div className="habit-menu">
              <button
                onClick={() => {
                  setMenuOpen(false)
                  onEdit?.(habit)
                }}
              >
                Edit
              </button>

              <button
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
      </div>

      <h3 className="habit-title">{habit.title}</h3>

      <p className="habit-category">
        {habit.categoryName || 'Uncategorized'}
      </p>

      <div className="habit-schedule">
        <span className="habit-schedule-label">Repeats on</span>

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

      <div className="habit-card-bottom">
        <div className="habit-streak">
          <Flame size={16} />
          <span>Habit schedule</span>
        </div>

        {habit.startTime && (
          <span className="habit-time">
            {habit.startTime.slice(0, 5)}
          </span>
        )}
      </div>
    </article>
  )
}

export default HabitCard
