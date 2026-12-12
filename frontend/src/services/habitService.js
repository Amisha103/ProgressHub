
import api from './api'

const habitService = {
  async getHabits() {
    const response = await api.get('/habits')
    return response.data
  },

  async createHabit(habitData) {
    const response = await api.post('/habits', habitData)
    return response.data
  },

  async updateHabit(id, habitData) {
    const response = await api.put(`/habits/${id}`, habitData)
    return response.data
  },

  async archiveHabit(id) {
    const response = await api.patch(`/habits/${id}/archive`)
    return response.data
  },
  async getTaskHistoryRange(startDate, endDate) {
  const response = await api.get('/daily-tasks/history/range', {
    params: { startDate, endDate },
  })

  return response.data
},

  async getHabitStreak(id) {
    const response = await api.get(`/habits/${id}/streak`)
    return response.data
  },
}

export default habitService
