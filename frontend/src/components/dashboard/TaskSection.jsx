import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import TaskItem from './TaskItem'

const readOrder = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

function TaskSection({
  title,
  tasks = [],
  onToggle,
  onMove,
  onDelete,
  emptyMessage,
  updatingTaskIds = new Set(),
  orderKey,
  collapsible = false,
}) {
  const [open, setOpen] = useState(!collapsible)
  const [order, setOrder] = useState(() => (orderKey ? readOrder(orderKey) : []))
  const [dragged, setDragged] = useState(null)

  const rank = (task) => {
    const index = order.indexOf(task.id)
    return index < 0 ? order.length : index
  }
  // Saved order first, completed tasks sink to the bottom
  const sorted = [...tasks].sort(
    (a, b) =>
      (a.status === 'COMPLETED') - (b.status === 'COMPLETED') || rank(a) - rank(b)
  )
  const allDone = orderKey && tasks.length > 0 &&
    tasks.every((task) => task.status === 'COMPLETED')

  const dropOn = (targetId) => {
    if (!dragged || dragged === targetId) return
    const ids = sorted.map((task) => task.id)
    const to = ids.indexOf(targetId)
    ids.splice(ids.indexOf(dragged), 1)
    ids.splice(to, 0, dragged)
    setOrder(ids)
    localStorage.setItem(orderKey, JSON.stringify(ids))
    setDragged(null)
  }

  return (
    <section className="dashboard-card task-section">
      <div className="dashboard-card-header">
        <div>
          <h3>{title}</h3>
          <p>
            {tasks.length} tasks
            {orderKey && tasks.length > 1 && ' · drag to reorder'}
          </p>
        </div>
        {collapsible && tasks.length > 0 && (
          <button
            type="button"
            className="section-toggle"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
          >
            {open ? 'Hide' : 'Show'}
            <ChevronDown size={15} className={open ? 'turned' : ''} />
          </button>
        )}
      </div>

      {allDone && <div className="all-done">🎉 All done for today!</div>}

      {(open || tasks.length === 0) && (
        <div className="task-list">
          {sorted.length > 0 ? (
            sorted.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={onToggle}
                onMove={onMove}
                onDelete={onDelete}
                disabled={updatingTaskIds.has(task.id)}
                dragProps={orderKey && {
                  draggable: true,
                  onDragStart: () => setDragged(task.id),
                  onDragOver: (event) => event.preventDefault(),
                  onDrop: () => dropOn(task.id),
                }}
              />
            ))
          ) : (
            <p className="empty-tasks">{emptyMessage || 'No tasks yet.'}</p>
          )}
        </div>
      )}
    </section>
  )
}

export default TaskSection
