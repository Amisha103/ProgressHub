import { useState } from 'react'
import { Clock, Check } from 'lucide-react'

function TaskItem({ task, onToggle, onMove, onDelete, disabled = false }) {
  const [confirming, setConfirming] = useState(false)
  const completed = task.status === 'COMPLETED'

  const handleToggle = () => {
    if (!disabled && onToggle) {
      onToggle(task.id, completed ? 'PENDING' : 'COMPLETED')
    }
  }

  return (
    <div className={`task-item ${completed ? 'task-completed' : ''}`}>
      <button
        className={`task-checkbox ${completed ? 'checked' : ''}`}
        onClick={handleToggle}
        disabled={disabled}
        aria-label={completed ? 'Mark as incomplete' : 'Mark as complete'}
      >
        {completed && <Check size={15} />}
      </button>

      <div className="task-details">
        <span className="task-title">{task.title}</span>

        {task.startTime && (
          <span className="task-time">
            <Clock size={13} />
            {task.startTime.slice(0, 5)}
          </span>
        )}
      </div>
   {onMove && !task.habitId && (
  <div className="task-actions">
    <button type="button" className="task-move-button"
      onClick={() => onMove(task.id)}>
      Move to today
    </button>
    <button type="button" className="task-delete-button"
      onClick={() => (confirming ? onDelete(task.id) : setConfirming(true))}
      onBlur={() => setConfirming(false)}>
      {confirming ? 'Confirm delete' : 'Delete'}
    </button>
  </div>
)}
    </div>
  )
}

export default TaskItem
