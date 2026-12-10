
import { useState } from 'react'

import TaskSection from '../components/dashboard/TaskSection'
import ProgressCard from '../components/dashboard/ProgressCard'
import StreakCard from '../components/dashboard/StreakCard'

function Dashboard() {
  const [todayTasks, setTodayTasks] = useState([
    { id: 1, title: 'Morning workout', time: '7:00 AM', completed: true },
    { id: 2, title: 'Read for 30 minutes', time: '9:00 AM', completed: false },
    { id: 3, title: 'Work on personal project', time: '11:00 AM', completed: false },
    { id: 4, title: 'Evening walk', time: '6:00 PM', completed: false },
  ])

  const [previousTasks, setPreviousTasks] = useState([
    { id: 5, title: 'Complete yesterday’s journal', completed: false },
    { id: 6, title: 'Organize study notes', completed: false },
  ])

  const handleToggleToday = (id, completed) => {
    setTodayTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, completed } : task
      )
    )
  }

  const handleTogglePrevious = (id, completed) => {
    setPreviousTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, completed } : task
      )
    )
  }

  const handleAddTask = () => {
    const title = window.prompt('Enter your new task:')

    if (!title?.trim()) return

    setTodayTasks((previous) => [
      ...previous,
      {
        id: Date.now(),
        title: title.trim(),
        completed: false,
      },
    ])
  }

  const completedTasks = todayTasks.filter(
    (task) => task.completed
  ).length

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <h2>Welcome back!</h2>
          <p>Small steps today, big progress tomorrow.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-left">
          <TaskSection
            title="Moved from earlier days"
            tasks={previousTasks}
            onToggle={handleTogglePrevious}
            emptyMessage="You're all caught up!"
          />

          <TaskSection
            title="Today's Tasks"
            tasks={todayTasks}
            onToggle={handleToggleToday}
            onAddTask={handleAddTask}
            emptyMessage="No tasks planned for today."
          />
        </div>

        <div className="dashboard-right">
          <ProgressCard
            completed={completedTasks}
            total={todayTasks.length}
          />

          <StreakCard
            currentStreak={5}
            bestStreak={12}
          />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
