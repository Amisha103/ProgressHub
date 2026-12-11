
import { Clock, Check } from 'lucide-react'

function TaskItem({ task, onToggle, disabled = false }) {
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
    </div>
  )
}

export default TaskItem
