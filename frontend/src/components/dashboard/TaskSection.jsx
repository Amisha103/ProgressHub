import TaskItem from './TaskItem'

function TaskSection({
  title,
  tasks = [],
  onToggle,
  onMove,
  onDelete,
  emptyMessage,
  updatingTaskIds = new Set(),
}) {
  return (
    <section className="dashboard-card task-section">
      <div className="dashboard-card-header">
        <div>
          <h3>{title}</h3>
          <p>{tasks.length} tasks</p>
        </div>
      </div>

      <div className="task-list">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={onToggle}
              onMove={onMove}
              onDelete={onDelete}
              disabled={updatingTaskIds.has(task.id)}
            />
          ))
        ) : (
          <p className="empty-tasks">
            {emptyMessage || 'No tasks yet.'}
          </p>
        )}
      </div>
    </section>
  )
}

export default TaskSection