import { useEffect, useState } from 'react'
import habitService from '../../services/habitService'

function HabitStreak({ habitId, status }) {
  const [days, setDays] = useState(null)

  // Reloads when the task is ticked or unticked
  useEffect(() => {
    let active = true
    habitService
      .getHabitStreak(habitId)
      .then((streak) => active && setDays(streak.currentStreak))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [habitId, status])

  if (days === null) return null

  return (
    <span className="habit-streak">
      🔥 {days === 0 ? 'No streak yet' : `${days} day${days === 1 ? '' : 's'} streak`}
    </span>
  )
}

export default HabitStreak