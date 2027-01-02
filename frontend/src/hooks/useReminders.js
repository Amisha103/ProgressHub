import { useEffect } from 'react'
import dailyTaskService from '../services/dailyTaskService'
import scheduleService from '../services/scheduleService'

const KEY = 'progresshub-reminders'

export const remindersOn = () =>
  localStorage.getItem(KEY) === 'on' &&
  'Notification' in window &&
  Notification.permission === 'granted'

export async function setReminders(on) {
  if (on) {
    if (!('Notification' in window)) return false
    if ((await Notification.requestPermission()) !== 'granted') return false
  }
  localStorage.setItem(KEY, on ? 'on' : 'off')
  return on
}

export default function useReminders() {
  useEffect(() => {
    const check = async () => {
      if (!remindersOn()) return
      try {
        const now = new Date()
        const today = now.toLocaleDateString('en-CA')
        await dailyTaskService.getTodayTasks() // creates today's habit tasks
        const tasks = await scheduleService.getTasksForDate(today)

        tasks.forEach((task) => {
          if (!task.startTime || task.status !== 'PENDING') return

          const late = now - new Date(`${today}T${task.startTime}`)
          const sentKey = `reminded-${task.id}-${today}`
          if (late < 0 || late > 10 * 60000 || localStorage.getItem(sentKey)) return

          navigator.serviceWorker.ready.then((worker) =>
            worker.showNotification('ProgressHub reminder', {
              body: `${task.title} at ${task.startTime.slice(0, 5)}`,
              icon: '/icon-192.png',
            })
          )
          localStorage.setItem(sentKey, '1')
        })
      } catch (error) {
        console.error('Reminder check failed', error)
      }
    }

    check()
    const timer = setInterval(check, 60000)
    return () => clearInterval(timer)
  }, [])
}