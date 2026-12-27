
import api from './api'

const steppieService = {
  // Generate a new AI roadmap
  async chat(goal, messages) {
    const response = await api.post('/steppie/chat', { goal, messages })
    return response.data.reply
  },

  async generateRoadmap(goal, messages = [], material = '') {
    const response = await api.post('/steppie/roadmaps/generate', {
      goal,
      messages,
      material,
    })

    return response.data
  },

  // Get all saved roadmaps
  async getRoadmaps() {
    const response = await api.get('/steppie/roadmaps')
    return response.data
  },

  // Add a step to a roadmap
  async createStep(roadmapId, stepData) {
    const response = await api.post(
      `/steppie/roadmaps/${roadmapId}/steps`,
      stepData
    )

    return response.data
  },

  // Update an existing roadmap step
  async updateStep(roadmapId, stepId, stepData) {
    const response = await api.put(
      `/steppie/roadmaps/${roadmapId}/steps/${stepId}`,
      stepData
    )

    return response.data
  },

  // Reorder steps within a week
  async reorderSteps(roadmapId, weekNumber, stepIds) {
    await api.put(
      `/steppie/roadmaps/${roadmapId}/steps/reorder`,
      {
        weekNumber,
        stepIds,
      }
    )
  },

  // Delete a roadmap step
  async deleteStep(roadmapId, stepId) {
    await api.delete(
      `/steppie/roadmaps/${roadmapId}/steps/${stepId}`
    )
  },
}

export default steppieService
