
import { useState } from 'react'
import { Check, Flame, MoreVertical } from 'lucide-react'

function HabitCard({ habit, onToggle, onEdit, onDelete }) {
  const [completed, setCompleted] = useState(habit.completed)
  const [menuOpen, setMenuOpen] = useState(false)

  const handleToggle = () => {
    const updatedStatus = !completed
    setCompleted(updatedStatus)

    if (onToggle) {
      onToggle(habit.id, updatedStatus)
    }
  }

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
              <button onClick={() => {
                setMenuOpen(false)
                onEdit?.(habit)
              }}>
                Edit
              </button>

              <button onClick={() => {
                setMenuOpen(false)
                onDelete?.(habit.id)
              }}>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <h3 className="habit-title">{habit.name}</h3>

      <p className="habit-category">
        {habit.category || 'Uncategorized'}
      </p>

      <div className="habit-card-bottom">
        <div className="habit-streak">
          <Flame size={16} />
          <span>{habit.streak || 0} day streak</span>
        </div>

        <button
          className={`habit-check-button ${completed ? 'completed' : ''}`}
          onClick={handleToggle}
          aria-label={completed ? 'Mark habit incomplete' : 'Mark habit complete'}
        >
          {completed ? <Check size={17} /> : 'Done'}
        </button>
      </div>
    </article>
  )
}

export default HabitCard
