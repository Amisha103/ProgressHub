import { useState } from 'react'
import { Clock, Check, ChevronDown, GripVertical } from 'lucide-react'
import HabitStreak from './HabitStreak'
function TaskItem({ task, onToggle, onMove, onDelete, disabled = false, dragProps }) {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const completed = task.status === 'COMPLETED'
  const details = task.notes || task.description

  return (
    <div className={`task-item ${completed ? 'task-completed' : ''}`} {...dragProps}>
      {dragProps && <GripVertical size={16} className="task-grip" aria-hidden="true" />}

      <button
        className={`task-checkbox ${completed ? 'checked' : ''}`}
        onClick={() => onToggle?.(task.id, completed ? 'PENDING' : 'COMPLETED')}
        disabled={disabled}
        aria-label={completed ? 'Mark as incomplete' : 'Mark as complete'}
      >
        {completed && <Check size={15} />}
      </button>

      <div className="task-details">
        <button
          type="button"
          className="task-title-button"
          onClick={() => setOpen(!open)}
          aria-expanded={details ? open : undefined}
          disabled={!details}
        >
          <span className="task-title">{task.title}</span>
          {details && <ChevronDown size={15} className={open ? 'turned' : ''} />}
        </button>
        {task.habitId && (
  <HabitStreak habitId={task.habitId} status={task.status} />
)}
        {task.startTime && (
          <span className="task-time">
            <Clock size={13} />
            {task.startTime.slice(0, 5)}
          </span>
        )}
        {open && <p className="task-notes">{details}</p>}
      </div>

      {onMove && !task.habitId && (
        <div className="task-actions">
          <button type="button" className="task-move-button" onClick={() => onMove(task.id)}>
            Move to today
          </button>
          <button
            type="button"
            className="task-delete-button"
            onClick={() => (confirming ? onDelete(task.id) : setConfirming(true))}
            onBlur={() => setConfirming(false)}
          >
            {confirming ? 'Confirm delete' : 'Delete'}
          </button>
        </div>
      )}
    </div>
  )
}

export default TaskItem
