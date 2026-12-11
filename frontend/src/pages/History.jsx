
import { useState } from 'react'
import { CalendarDays, CheckCircle2, Clock } from 'lucide-react'
import '../styles/history.css'
function History() {
  const [selectedFilter, setSelectedFilter] = useState('all')

  const historyTasks = [
    {
      id: 1,
      title: 'Morning workout',
      date: '2026-12-09',
      time: '7:00 AM',
      completed: true,
    },
    {
      id: 2,
      title: 'Read for 30 minutes',
      date: '2026-12-09',
      time: '9:00 AM',
      completed: true,
    },
    {
      id: 3,
      title: 'Complete project work',
      date: '2026-12-09',
      time: '11:00 AM',
      completed: false,
    },
    {
      id: 4,
      title: 'Evening walk',
      date: '2026-12-08',
      time: '6:00 PM',
      completed: true,
    },
  ]

  const filteredTasks = historyTasks.filter((task) => {
    if (selectedFilter === 'completed') return task.completed
    if (selectedFilter === 'missed') return !task.completed
    return true
  })

  return (
    <div className="history-page">
      <div className="history-page-header">
        <div>
          <h2>Your History</h2>
          <p>Look back at your efforts and celebrate your progress.</p>
        </div>
      </div>

      <div className="history-filters">
        <button
          className={selectedFilter === 'all' ? 'active' : ''}
          onClick={() => setSelectedFilter('all')}
        >
          All Tasks
        </button>

        <button
          className={selectedFilter === 'completed' ? 'active' : ''}
          onClick={() => setSelectedFilter('completed')}
        >
          Completed
        </button>

        <button
          className={selectedFilter === 'missed' ? 'active' : ''}
          onClick={() => setSelectedFilter('missed')}
        >
          Missed
        </button>
      </div>

      <div className="history-list">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <article className="history-task-card" key={task.id}>
              <div className="history-task-icon">
                {task.completed
                  ? <CheckCircle2 size={21} />
                  : <Clock size={21} />
                }
              </div>

              <div className="history-task-details">
                <h3>{task.title}</h3>

                <div className="history-task-meta">
                  <span>
                    <CalendarDays size={14} />
                    {task.date}
                  </span>

                  <span>{task.time}</span>
                </div>
              </div>

              <span className={`history-status ${task.completed ? 'completed' : 'missed'}`}>
                {task.completed ? 'Completed' : 'Missed'}
              </span>
            </article>
          ))
        ) : (
          <div className="history-empty">
            <CalendarDays size={30} />
            <h3>No tasks found</h3>
            <p>There are no tasks matching this filter.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default History
