
import { Plus } from 'lucide-react'
import TaskItem from './TaskItem'

function TaskSection({ title, tasks, onToggle, onAddTask, emptyMessage }) {
  return (
    <section className="dashboard-card task-section">
      <div className="dashboard-card-header">
        <div>
          <h3>{title}</h3>
          <p>{tasks.length} tasks</p>
        </div>

        {onAddTask && (
          <button
            className="add-task-button"
            onClick={onAddTask}
            aria-label="Add task"
          >
            <Plus size={18} />
            <span>Add Task</span>
          </button>
        )}
      </div>

      <div className="task-list">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={onToggle}
            />
          ))
        ) : (
          <p className="empty-tasks">{emptyMessage || 'No tasks yet.'}</p>
        )}
      </div>
    </section>
  )
}

export default TaskSection
