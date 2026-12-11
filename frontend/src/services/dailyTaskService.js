
import api from './api'

const dailyTaskService = {
  async getTodayTasks() {
    const response = await api.get('/daily-tasks')
    return response.data
  },

  async updateTaskStatus(id, status) {
    const response = await api.patch(
      `/daily-tasks/${id}/status`,
      { status }
    )
    return response.data
  },

  async getTaskHistory(date) {
    const response = await api.get('/daily-tasks/history', {
      params: { date },
    })
    return response.data
  },

  async getTaskHistoryRange(startDate, endDate) {
    const response = await api.get('/daily-tasks/history/range', {
      params: { startDate, endDate },
    })
    return response.data
  },
}

export default dailyTaskService
