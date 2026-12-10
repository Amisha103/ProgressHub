
import { useState } from 'react'
import { Clock, Check } from 'lucide-react'

function TaskItem({ task, onToggle }) {
  const [completed, setCompleted] = useState(task.completed)

  const handleToggle = () => {
    const updatedStatus = !completed
    setCompleted(updatedStatus)

    if (onToggle) {
      onToggle(task.id, updatedStatus)
    }
  }

  return (
    <div className={`task-item ${completed ? 'task-completed' : ''}`}>
      <button
        className={`task-checkbox ${completed ? 'checked' : ''}`}
        onClick={handleToggle}
        aria-label={completed ? 'Mark as incomplete' : 'Mark as complete'}
      >
        {completed && <Check size={15} />}
      </button>

      <div className="task-details">
        <span className="task-title">{task.title}</span>

        {task.time && (
          <span className="task-time">
            <Clock size={13} />
            {task.time}
          </span>
        )}
      </div>
    </div>
  )
}

export default TaskItem
