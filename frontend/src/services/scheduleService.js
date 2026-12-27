
import api from './api'

const scheduleService = {
  // Add all steps from a roadmap to the user's schedule
  async scheduleRoadmap(roadmapId, startDate, days) {
    const response = await api.post(
      `/steppie/scheduled-tasks/roadmaps/${roadmapId}`,
      null,
      { params: { startDate, days: days?.join(',') } }
    )

    return response.data
  },

  // Get all scheduled tasks for a particular date
  async getTasksForDate(date) {
    const response = await api.get(
      '/steppie/scheduled-tasks/date',
      {
        params: { date },
      }
    )

    return response.data
  },

  // Get scheduled tasks belonging to a roadmap
  async getTasksForRoadmap(roadmapId) {
    const response = await api.get(
      `/steppie/scheduled-tasks/roadmaps/${roadmapId}`
    )

    return response.data
  },

  // Update task status (PENDING, COMPLETED, CANCELLED)
  async updateStatus(taskId, status) {
    const response = await api.patch(
      `/steppie/scheduled-tasks/${taskId}/status`,
      { status }
    )

    return response.data
  },

  // Change a scheduled task's date
  async rescheduleTask(taskId, scheduledDate) {
    const response = await api.patch(
      `/steppie/scheduled-tasks/${taskId}/reschedule`,
      { scheduledDate }
    )

    return response.data
  },

  // Create a custom scheduled task
  async createCustomTask(taskData, roadmapId = null) {
    const response = await api.post(
      '/steppie/scheduled-tasks/custom',
      taskData,
      {
        params: roadmapId ? { roadmapId } : {},
      }
    )

    return response.data
  },

  // Edit a custom scheduled task
  async updateCustomTask(taskId, taskData) {
    const response = await api.put(
      `/steppie/scheduled-tasks/custom/${taskId}`,
      taskData
    )

    return response.data
  },

async getUpcomingTasks() {
  const response = await api.get('/steppie/scheduled-tasks/upcoming')
  return response.data
},

async updateRoadmapTask(taskId, taskData) {
  const response = await api.put(
    `/steppie/scheduled-tasks/roadmap/${taskId}`,
    taskData
  )
  return response.data
},
  // Delete a scheduled task
  async deleteScheduledTask(taskId) {
    await api.delete(
      `/steppie/scheduled-tasks/${taskId}`
    )
  },
  async getOverdueTasks() {
  const response = await api.get('/steppie/scheduled-tasks/overdue')
  return response.data
},
}

export default scheduleService
