
import Loader from '../components/common/Loader'
import { useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, Clock, LoaderCircle } from 'lucide-react'
import dailyTaskService from '../services/dailyTaskService'
import '../styles/history.css'

function getDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function History() {
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [historyTasks, setHistoryTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true)
        setError('')

        const today = new Date()
        const endDate = new Date(today)
        endDate.setDate(endDate.getDate() - 1)

        const startDate = new Date(endDate)
        startDate.setDate(startDate.getDate() - 29)

        const ranges = []

        let rangeEnd = new Date(endDate)

        while (rangeEnd >= startDate) {
          const rangeStart = new Date(rangeEnd)
          rangeStart.setDate(rangeStart.getDate() - 6)

          if (rangeStart < startDate) {
            rangeStart.setTime(startDate.getTime())
          }

          ranges.push({
            startDate: getDateString(rangeStart),
            endDate: getDateString(rangeEnd),
          })

          rangeEnd = new Date(rangeStart)
          rangeEnd.setDate(rangeEnd.getDate() - 1)
        }

        const results = await Promise.all(
          ranges.map((range) =>
            dailyTaskService.getTaskHistoryRange(
              range.startDate,
              range.endDate
            )
          )
        )

        const tasks = results.flat().map((task) => ({
          ...task,
          completed: task.status === 'COMPLETED',
        }))

        tasks.sort((a, b) =>
          new Date(b.scheduledDate) - new Date(a.scheduledDate)
        )

        setHistoryTasks(tasks)
      } catch (err) {
        console.error('Failed to load task history:', err)
        setError('Unable to load your history. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [])

  const filteredTasks = historyTasks.filter((task) => {
    if (selectedFilter === 'completed') return task.completed
    if (selectedFilter === 'missed') return !task.completed
    return true
  })

  const groupedTasks = filteredTasks.reduce((groups, task) => {
    const date = task.scheduledDate

    if (!groups[date]) {
      groups[date] = []
    }

    groups[date].push(task)
    return groups
  }, {})

  const formatDate = (dateString) => {
    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }
    )
  }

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

      {loading ? (
        <div className="history-empty">
          <LoaderCircle size={28} className="history-loader" />
          <Loader label="Loading history" />
        </div>
      ) : error ? (
        <div className="history-empty">
          <p>{error}</p>
        </div>
      ) : (
        <div className="history-list">
          {Object.keys(groupedTasks).length > 0 ? (
            Object.entries(groupedTasks).map(([date, tasks]) => (
              <section className="history-day" key={date}>
                <h3 className="history-date-heading">
                  <CalendarDays size={17} />
                  {formatDate(date)}
                </h3>

                {tasks.map((task) => (
                  <article className="history-task-card" key={task.id}>
                    <div className="history-task-icon">
                      {task.completed ? (
                        <CheckCircle2 size={21} />
                      ) : (
                        <Clock size={21} />
                      )}
                    </div>

                    <div className="history-task-details">
                      <h3>{task.title}</h3>
                      <div className="history-task-meta">
                        <span>
                          {task.sourceType === 'HABIT'
                            ? 'Habit'
                            : 'Scheduled task'}
                        </span>
                        {task.completedAt && (
                          <span>
                            Completed at{' '}
                            {new Date(task.completedAt).toLocaleTimeString(
                              'en-IN',
                              { hour: 'numeric', minute: '2-digit' }
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`history-status ${
                        task.completed ? 'completed' : 'missed'
                      }`}
                    >
                      {task.completed ? 'Completed' : 'Missed'}
                    </span>
                  </article>
                ))}
              </section>
            ))
          ) : (
            <div className="history-empty">
              <CalendarDays size={30} />
              <h3>No tasks found</h3>
              <p>There are no tasks matching this filter.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default History
