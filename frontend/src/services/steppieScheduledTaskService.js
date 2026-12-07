
const API_URL = import.meta.env.VITE_API_BASE_URL;

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('progresshub-token');

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 401) {
    throw new Error(
      'Your session may have expired. Please log in again.'
    );
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

const steppieScheduledTaskService = {
  scheduleRoadmap(roadmapId) {
    return request(
      `/steppie/scheduled-tasks/roadmaps/${roadmapId}`,
      { method: 'POST' }
    );
  },

  getForDate(date) {
    return request(
      `/steppie/scheduled-tasks?date=${date}`
    );
  },

  updateStatus(id, status) {
    return request(`/steppie/scheduled-tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  rescheduleTask(id, scheduledDate) {
    return request(`/steppie/scheduled-tasks/${id}/date`, {
      method: 'PATCH',
      body: JSON.stringify({ scheduledDate }),
    });
  },
  getForRoadmap(roadmapId) {
  return request(`/steppie/scheduled-tasks/roadmaps/${roadmapId}`);
},

createCustomTask(roadmapId, task) {
  return request(
    `/steppie/scheduled-tasks/roadmaps/${roadmapId}/custom`,
    {
      method: 'POST',
      body: JSON.stringify(task),
    }
  );
},
updateCustomTask(id, task) {
  return request(`/steppie/scheduled-tasks/${id}/custom`, {
    method: 'PUT',
    body: JSON.stringify(task),
  })
},

deleteScheduledTask(id) {
  return request(`/steppie/scheduled-tasks/${id}`, {
    method: 'DELETE',
  });
},
};

export default steppieScheduledTaskService;
