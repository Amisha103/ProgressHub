
import { useEffect, useState } from 'react'

import TaskSection from '../components/dashboard/TaskSection'
import ProgressCard from '../components/dashboard/ProgressCard'
import dailyTaskService from '../services/dailyTaskService'
import habitService from '../services/habitService'
import '../styles/dashboard.css'

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getPreviousDateRange(today) {
  const [year, month, day] = today.split('-').map(Number)

  const endDate = new Date(year, month - 1, day)
  endDate.setDate(endDate.getDate() - 1)

  const startDate = new Date(endDate)
  startDate.setDate(startDate.getDate() - 6)

  return {
    startDate: getLocalDateString(startDate),
    endDate: getLocalDateString(endDate),
  }
}

function Dashboard() {
  const [todayTasks, setTodayTasks] = useState([])
  const [previousTasks, setPreviousTasks] = useState([])

  const [currentStreak, setCurrentStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingTaskIds, setUpdatingTaskIds] = useState(new Set())

  useEffect(() => {
    let cancelled = false

    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const [todayData, habitsData] = await Promise.all([
          dailyTaskService.getTodayTasks(),
          habitService.getHabits(),
        ])

        if (cancelled) return

        setTodayTasks(todayData)

        const todayDate =
          todayData.length > 0
            ? todayData[0].scheduledDate
            : getLocalDateString()

        const { startDate, endDate } =
          getPreviousDateRange(todayDate)

        const [historyData, streakResults] = await Promise.all([
          dailyTaskService.getTaskHistoryRange(startDate, endDate),
          Promise.allSettled(
            habitsData.map((habit) =>
              habitService.getHabitStreak(habit.id)
            )
          ),
        ])

        if (cancelled) return

        setPreviousTasks(
          historyData.filter(
            (task) => task.status !== 'COMPLETED'
          )
        )

        const streaks = streakResults
          .filter((result) => result.status === 'fulfilled')
          .map((result) => result.value)

        setCurrentStreak(
          streaks.reduce(
            (highest, streak) =>
              Math.max(highest, streak.currentStreak),
            0
          )
        )

        setBestStreak(
          streaks.reduce(
            (highest, streak) =>
              Math.max(highest, streak.longestStreak),
            0
          )
        )
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            'Unable to load your dashboard. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      cancelled = true
    }
  }, [])

  const handleToggleToday = async (id, newStatus) => {
    try {
      setError('')

      setUpdatingTaskIds((previous) =>
        new Set(previous).add(id)
      )

      const updatedTask =
        await dailyTaskService.updateTaskStatus(id, newStatus)

      setTodayTasks((previous) =>
        previous.map((task) =>
          task.id === id ? updatedTask : task
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update task status. Please try again.'
      )
    } finally {
      setUpdatingTaskIds((previous) => {
        const next = new Set(previous)
        next.delete(id)
        return next
      })
    }
  }

  const handleTogglePrevious = async (id, newStatus) => {
    try {
      setError('')

      setUpdatingTaskIds((previous) =>
        new Set(previous).add(id)
      )

      const updatedTask =
        await dailyTaskService.updateTaskStatus(id, newStatus)

      setPreviousTasks((previous) =>
        newStatus === 'COMPLETED'
          ? previous.filter((task) => task.id !== id)
          : previous.map((task) =>
              task.id === id ? updatedTask : task
            )
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update task status. Please try again.'
      )
    } finally {
      setUpdatingTaskIds((previous) => {
        const next = new Set(previous)
        next.delete(id)
        return next
      })
    }
  }

  const completedTasks = todayTasks.filter(
    (task) => task.status === 'COMPLETED'
  ).length

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <h2>Welcome back!</h2>
          <p>Small steps today, big progress tomorrow.</p>
        </div>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="page-placeholder">
          <p>Loading your dashboard...</p>
        </div>
      ) : (
        <div className="dashboard-grid">
          <div className="dashboard-left">
            <TaskSection
              title="Moved from earlier days"
              tasks={previousTasks}
              onToggle={handleTogglePrevious}
              emptyMessage="You're all caught up!"
              updatingTaskIds={updatingTaskIds}
            />

            <TaskSection
              title="Today's Tasks"
              tasks={todayTasks}
              onToggle={handleToggleToday}
              emptyMessage="No habits scheduled for today."
              updatingTaskIds={updatingTaskIds}
            />
          </div>

          <div className="dashboard-right">
            <ProgressCard
              completed={completedTasks}
              total={todayTasks.length}
            />

            <section className="dashboard-card streak-card">
              <div className="dashboard-card-header">
                <div>
                  <h3>Your Streaks</h3>
                  <p>Consistency creates progress.</p>
                </div>
                <span>🔥</span>
              </div>

              <div className="streak-stats">
                <div>
                  <span className="streak-number">
                    {currentStreak}
                  </span>
                  <span className="streak-label">
                    Current streak
                  </span>
                </div>

                <div>
                  <span className="streak-number">
                    {bestStreak}
                  </span>
                  <span className="streak-label">
                    Best streak
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
