
import api from './api'

const analyticsService = {
  async getWeeklyAnalytics() {
    const response = await api.get('/analytics/weekly')
    return response.data
  },

  async getMonthlyAnalytics() {
    const response = await api.get('/analytics/monthly')
    return response.data
  },

  async getRoadmapAnalytics() {
    const response = await api.get('/analytics/roadmaps')
    return response.data
  },
}

export default analyticsService
