
import Loader from '../components/common/Loader'
import DailyThought from '../components/dashboard/DailyThought'
import { useEffect, useState } from 'react'

import TaskSection from '../components/dashboard/TaskSection'
import ProgressCard from '../components/dashboard/ProgressCard'
import dailyTaskService from '../services/dailyTaskService'
import habitService from '../services/habitService'
import scheduleService from '../services/scheduleService'
import '../styles/dashboard.css'
import StreakCard from '../components/dashboard/StreakCard'
function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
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

        const today = getLocalDateString()

        const [habitsData, scheduledToday] = await Promise.all([
          dailyTaskService.getTodayTasks(),
          scheduleService.getTasksForDate(today),
        ])

        if (cancelled) return

        // Identify habits and scheduled tasks separately.
        const habits = habitsData.map((task) => ({
          ...task,
          taskType: 'HABIT',
          id: `habit-${task.id}`,
          entityId: task.id,
        }))

       const habitIds = new Set(
  habitsData.map((task) => task.habitId).filter(Boolean)
)

const scheduled = scheduledToday
  .filter(
    (task) =>
      task.status !== 'CANCELLED' &&
      !habitIds.has(task.habitId)
  )
  .map((task) => ({
    ...task,
    taskType: 'SCHEDULED',
    id: `scheduled-${task.id}`,
    entityId: task.id,
  }))
      

setTodayTasks([...habits, ...scheduled])

        // Load scheduled tasks from the previous 7 days.
    const overdue = await scheduleService.getOverdueTasks()

if (cancelled) return

setPreviousTasks(
  overdue
    .filter((task) => !task.habitId)
    .map((task) => ({
      ...task,
      taskType: 'SCHEDULED',
      id: `scheduled-${task.id}`,
      entityId: task.id,
    }))
)

        

        // Keep existing habit streak calculations.
     const streakResults = await Promise.allSettled(
  habitsData.map((habit) =>
    habitService.getHabitStreak(habit.habitId)
  )
)

        if (cancelled) return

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
    const task = todayTasks.find((item) => item.id === id)

    if (!task) return

    try {
      setError('')
      setUpdatingTaskIds((previous) =>
        new Set(previous).add(id)
      )

      let updatedTask

      if (task.taskType === 'HABIT') {
        updatedTask = await dailyTaskService.updateTaskStatus(
          task.entityId,
          newStatus
        )
      } else {
        updatedTask = await scheduleService.updateStatus(
          task.entityId,
          newStatus
        )
      }

      setTodayTasks((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...updatedTask,
                taskType: task.taskType,
                id,
                entityId: task.entityId,
              }
            : item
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
  const handleMoveToToday = async (id) => {
  const task = previousTasks.find((item) => item.id === id)
  if (!task) return

  try {
    setError('')
    await scheduleService.rescheduleTask(task.entityId, getLocalDateString())
    setPreviousTasks((list) => list.filter((item) => item.id !== id))
    setTodayTasks((list) => [...list, task])
  } catch {
    setError('Unable to move this task.')
  }
}
const handleDeleteMissed = async (id) => {
  const task = previousTasks.find((item) => item.id === id)
  if (!task) return

  try {
    setError('')
    await scheduleService.deleteScheduledTask(task.entityId)
    setPreviousTasks((list) => list.filter((item) => item.id !== id))
  } catch {
    setError('Unable to delete this task.')
  }
}

  const handleTogglePrevious = async (id, newStatus) => {
    const task = previousTasks.find((item) => item.id === id)

    if (!task) return

    try {
      setError('')
      setUpdatingTaskIds((previous) =>
        new Set(previous).add(id)
      )

      const updatedTask = await scheduleService.updateStatus(
        task.entityId,
        newStatus
      )

      setPreviousTasks((previous) =>
        newStatus === 'COMPLETED'
          ? previous.filter((item) => item.id !== id)
          : previous.map((item) =>
              item.id === id
                ? {
                    ...updatedTask,
                    taskType: 'SCHEDULED',
                    id,
                    entityId: task.entityId,
                  }
                : item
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
 const handleMissedClick = (id, newStatus) => {
  const task = previousTasks.find((item) => item.id === id)

  // Habits are marked complete; schedules move to today
  if (task?.habitId) return handleTogglePrevious(id, newStatus)
  return handleMoveToToday(id)
}
  const completedTasks = todayTasks.filter(
    (task) => task.status === 'COMPLETED'
  ).length

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <h2>Welcome back!</h2>
          <DailyThought />
        </div>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="page-placeholder">
          <Loader label="Loading your day" />
        </div>
      ) : (
        <div className="dashboard-grid">
         <div className="dashboard-left">
  <TaskSection
    orderKey="progresshub-today-order"
    title="Today's Tasks"
    tasks={todayTasks}
    onToggle={handleToggleToday}
    emptyMessage="No habits or scheduled tasks for today."
    updatingTaskIds={updatingTaskIds}
  />
<TaskSection
  collapsible
  title="Missed schedules"
  tasks={previousTasks}
  onToggle={handleMoveToToday}
  onMove={handleMoveToToday}
  onDelete={handleDeleteMissed}
  emptyMessage="No missed schedules."
  updatingTaskIds={updatingTaskIds}
/>
          </div>
          <div className="dashboard-right">
            <ProgressCard
              completed={completedTasks}
              total={todayTasks.length}
            />
<StreakCard
  currentStreak={currentStreak}
  bestStreak={bestStreak}
/>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
