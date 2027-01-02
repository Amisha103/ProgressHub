
import Loader from '../components/common/Loader'
import shortTitle from '../utils/shortTitle'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Plus,
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'

import HabitCard from '../components/habits/HabitCard'
import HabitForm from '../components/habits/HabitForm'
import habitService from '../services/habitService'
import categoryService from '../services/categoryService'
import scheduleService from '../services/scheduleService'
import steppieService from '../services/steppieService'
import '../styles/habits.css'

// Today, this week and later, so the nearest work shows first
function groupTasks(tasks) {
  const day = (offset) => {
    const date = new Date()
    date.setDate(date.getDate() + offset)
    return date.toLocaleDateString('en-CA')
  }
  const today = day(0)
  const weekEnd = day(6)

  return [
    ['Today', tasks.filter((task) => task.scheduledDate <= today)],
    ['This week', tasks.filter((task) => task.scheduledDate > today && task.scheduledDate <= weekEnd)],
    ['Later', tasks.filter((task) => task.scheduledDate > weekEnd)],
  ].filter(([, items]) => items.length > 0)
}

function Habits() {
  const [searchParams, setSearchParams] = useSearchParams()
  const roadmapFilter = searchParams.get('roadmapId')

  const [habits, setHabits] = useState([])
  const [categories, setCategories] = useState([])
  const [tasks, setTasks] = useState([])
  const [roadmaps, setRoadmaps] = useState([])

  const [loading, setLoading] = useState(true)
  const [scheduleLoading, setScheduleLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)

  const [selectedTask, setSelectedTask] = useState(null)
  const [showScheduleForm, setShowScheduleForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [savingSchedule, setSavingSchedule] = useState(false)

  const [scheduleForm, setScheduleForm] = useState({
    title: '',
    description: '',
    scheduledDate: '',
    estimatedMinutes: '',
  })

  useEffect(() => {
    const loadHabits = async () => {
      try {
        setLoading(true)
        setError('')

        const [habitsData, categoriesData] = await Promise.all([
          habitService.getHabits(),
          categoryService.getCategories(),
        ])

        setHabits(habitsData)
        setCategories(categoriesData)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your habits. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadHabits()
  }, [])

  const loadSchedules = async () => {
    try {
      setScheduleLoading(true)

      const [tasksData, roadmapsData] = await Promise.all([
        scheduleService.getUpcomingTasks(),
        steppieService.getRoadmaps(),
      ])

      setTasks(tasksData)
      setRoadmaps(roadmapsData)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load scheduled tasks. Please try again.'
      )
    } finally {
      setScheduleLoading(false)
    }
  }

  useEffect(() => {
    loadSchedules()
  }, [])

  const roadmapMap = useMemo(
    () => new Map(
      roadmaps.map((roadmap) => [
        String(roadmap.id),
        roadmap.title,
      ])
    ),
    [roadmaps]
  )

  const displayedTasks = useMemo(() => {
    if (!roadmapFilter) return tasks

    return tasks.filter(
      (task) => String(task.roadmapId) === roadmapFilter
    )
  }, [tasks, roadmapFilter])

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

  // HABIT FUNCTIONS

  const handleEdit = (habit) => {
    setEditingHabit(habit)
    setShowForm(true)
  }
  const handleSaveHabit = async (habitData) => {
    setError('')

    if (editingHabit) {
      const updatedHabit = await habitService.updateHabit(
        editingHabit.id,
        habitData
      )

      setHabits((previous) =>
        previous.map((habit) =>
          habit.id === editingHabit.id ? updatedHabit : habit
        )
      )
    } else {
      const newHabit = await habitService.createHabit(habitData)
      setHabits((previous) => [...previous, newHabit])
    }

    setShowForm(false)
    setEditingHabit(null)
  }
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to archive this habit?'
    )

    if (!confirmed) return

    try {
      setError('')
      await habitService.archiveHabit(id)

      setHabits((previous) =>
        previous.filter((habit) => habit.id !== id)
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to archive this habit. Please try again.'
      )
    }
  }

  // SCHEDULE FUNCTIONS

  const openCreateSchedule = () => {
    setEditingTask(null)

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)

    const tomorrowDate = [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, '0'),
      String(tomorrow.getDate()).padStart(2, '0'),
    ].join('-')

    setScheduleForm({
      title: '',
      description: '',
      scheduledDate: tomorrowDate,
      estimatedMinutes: '',
    })

    setShowScheduleForm(true)
  }

  const openEditSchedule = (task) => {
    setEditingTask(task)
    setSelectedTask(null)

    setScheduleForm({
      title: task.title || '',
      description: task.notes || '',
      scheduledDate: task.scheduledDate || '',
      estimatedMinutes: task.durationMinutes || '',
    })

    setShowScheduleForm(true)
  }

  const handleSaveSchedule = async (event) => {
    event.preventDefault()

    try {
      setSavingSchedule(true)
      setError('')

      const taskData = {
        title: scheduleForm.title.trim(),
        description: scheduleForm.description.trim() || null,
        scheduledDate: scheduleForm.scheduledDate,
             estimatedMinutes:
          scheduleForm.estimatedMinutes !== '' &&
          scheduleForm.estimatedMinutes !== null
            ? Number(scheduleForm.estimatedMinutes)
            : null,
      }

      if (editingTask) {
        if (editingTask.sourceType === 'ROADMAP_STEP') {
          await scheduleService.updateRoadmapTask(
            editingTask.id,
            taskData
          )
        } else {
          await scheduleService.updateCustomTask(
            editingTask.id,
            taskData
          )
        }
      } else {
        await scheduleService.createCustomTask(taskData)
      }

      setShowScheduleForm(false)
      setEditingTask(null)

      await loadSchedules()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save the scheduled task. Please try again.'
      )
    } finally {
      setSavingSchedule(false)
    }
  }

  const handleDeleteSchedule = async (task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    )

    if (!confirmed) return

    try {
      setError('')

      await scheduleService.deleteScheduledTask(task.id)

      setSelectedTask(null)
      await loadSchedules()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete the scheduled task. Please try again.'
      )
    }
  }

  const closeHabitForm = () => {
    setShowForm(false)
    setEditingHabit(null)
  }

  const closeScheduleForm = () => {
    setShowScheduleForm(false)
    setEditingTask(null)
  }

  return (
    <div className="habits-schedules-page">

      <div className="habits-schedules-header">
        <h2>Habits & Schedules</h2>
        <p>
          Build consistent habits and keep track of your upcoming tasks.
        </p>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <div className="habits-schedules-columns">

        {/* HABITS COLUMN */}

        <section className="habits-schedules-column">
          <div className="habits-schedules-column-header">
            <h3>My Habits</h3>

            <button
              className="create-habit-button"
              onClick={() => {
                setEditingHabit(null)
                setShowForm(true)
              }}
            >
              <Plus size={17} />
              <span>Add Habit</span>
            </button>
          </div>

          <div className="habits-summary">
            <span>{habits.length} active habits</span>
          </div>

          {loading ? (
            <div className="page-placeholder">
              <Loader label="Loading habits" />
            </div>
          ) : habits.length > 0 ? (
            <div className="habits-grid">
              {habits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={{
                    ...habit,
                    name: habit.title,
                    category: habit.categoryName,
                  }}
                  onEdit={() => handleEdit(habit)}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="page-placeholder">
              <h3>No habits yet</h3>
              <p>Create your first habit to get started!</p>
            </div>
          )}
        </section>

        {/* SCHEDULES COLUMN */}

        <section className="habits-schedules-column">

          <div className="habits-schedules-column-header">
            <div>
              <h3>Upcoming Schedules</h3>

              {roadmapFilter && (
                <p className="schedule-roadmap-name">
                  {shortTitle(roadmapMap.get(roadmapFilter)) || 'Selected roadmap'}
                </p>
              )}
            </div>

            <button
              className="add-schedule-button"
              onClick={openCreateSchedule}
            >
              <Plus size={17} />
              Add Custom Schedule
            </button>
          </div>

          {roadmapFilter && (
            <button
              type="button"
              className="schedule-clear-filter"
              onClick={() => setSearchParams({})}
            >
              Show all schedules
            </button>
          )}

          {scheduleLoading ? (
            <div className="page-placeholder">
              <Loader label="Loading schedules" />
            </div>
          ) : displayedTasks.length > 0 ? (
            <div className="schedule-list">

              {groupTasks(displayedTasks).map(([label, items]) => (
              <details className="schedule-group" key={label} open={label !== 'Later'}>
                <summary>{label} <span>{items.length}</span></summary>
              {items.map((task) => (
                <article
                  className="schedule-list-card schedule-clickable-card"
                  key={task.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedTask(task)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setSelectedTask(task)
                    }
                  }}
                >
                  <div className="schedule-card-main">
                    <h4>{task.title}</h4>

                    <p className="schedule-date">
                      <CalendarDays size={14} />
                      {formatDate(task.scheduledDate)}
                    </p>

                    {task.roadmapId && (
                      <p className="schedule-roadmap-name">
                        {shortTitle(roadmapMap.get(String(task.roadmapId))) ||
                          'Steppie Roadmap'}
                      </p>
                    )}
                  </div>
                </article>
              ))}
              </details>
              ))}

            </div>
          ) : (
            <div className="schedule-empty-state">
              <p>No upcoming scheduled tasks.</p>
              <p>
                Add a custom schedule or schedule a Steppie roadmap.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* HABIT FORM */}

      {showForm && (
        <HabitForm
          initialData={editingHabit}
          categories={categories}
          onClose={closeHabitForm}
          onSubmit={handleSaveHabit}
        />
      )}

      {/* TASK DETAILS MODAL */}

      {selectedTask && (
        <div
          className="schedule-modal-overlay"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="schedule-modal schedule-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="schedule-modal-heading">
              <h3>{selectedTask.title}</h3>

              <button
                type="button"
                className="schedule-close-button"
                onClick={() => setSelectedTask(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <p className="schedule-detail-item">
              <CalendarDays size={16} />
              {formatDate(selectedTask.scheduledDate)}
            </p>

            {selectedTask.notes && (
              <div className="schedule-description">
                <h4>Description</h4>
                <p>{selectedTask.notes}</p>
              </div>
            )}

            {selectedTask.startTime && (
              <p className="schedule-detail-item">
                <Clock size={16} />
                {selectedTask.startTime.slice(0, 5)}
              </p>
            )}

            {selectedTask.durationMinutes && (
              <p className="schedule-detail-item">
                <Clock size={16} />
                {selectedTask.durationMinutes} minutes
              </p>
            )}

            {selectedTask.roadmapId && (
              <p className="schedule-detail-roadmap">
                {roadmapMap.get(String(selectedTask.roadmapId)) ||
                  'Steppie Roadmap'}
              </p>
            )}

            <div className="schedule-modal-actions">

              <button
                type="button"
                className="schedule-edit-button"
                onClick={() => openEditSchedule(selectedTask)}
              >
                <Pencil size={15} />
                Edit
              </button>

              <button
                type="button"
                className="schedule-delete-button"
                onClick={() => handleDeleteSchedule(selectedTask)}
              >
                <Trash2 size={15} />
                Delete
              </button>

              <button
                type="button"
                className="schedule-cancel-button"
                onClick={() => setSelectedTask(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT SCHEDULE MODAL */}

      {showScheduleForm && (
        <div className="schedule-modal-overlay">
          <form
            className="schedule-modal"
            onSubmit={handleSaveSchedule}
          >
            <div className="schedule-modal-heading">
              <h3>
                {editingTask ? 'Edit Schedule' : 'Add Custom Schedule'}
              </h3>

              <button
                type="button"
                className="schedule-close-button"
                onClick={closeScheduleForm}
                disabled={savingSchedule}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <label htmlFor="schedule-title">
              Task title
            </label>

            <input
              id="schedule-title"
              type="text"
              maxLength={300}
              required
              value={scheduleForm.title}
              onChange={(event) =>
                setScheduleForm({
                  ...scheduleForm,
                  title: event.target.value,
                })
              }
              placeholder="What do you need to do?"
            />

            <label htmlFor="schedule-description">
              Description (optional)
            </label>

            <textarea
              id="schedule-description"
              maxLength={2000}
              value={scheduleForm.description}
              onChange={(event) =>
                setScheduleForm({
                  ...scheduleForm,
                  description: event.target.value,
                })
              }
              placeholder="Add some details..."
              rows={3}
            />

            <label htmlFor="schedule-date">
              Scheduled date
            </label>

            <input
              id="schedule-date"
              type="date"
              required
              min={new Date().toLocaleDateString('en-CA')}
              value={scheduleForm.scheduledDate}
              onChange={(event) =>
                setScheduleForm({
                  ...scheduleForm,
                  scheduledDate: event.target.value,
                })
              }
            />

            <label htmlFor="schedule-duration">
              Estimated duration (minutes)
            </label>

            <input
              id="schedule-duration"
              type="number"
              min="1"
              value={scheduleForm.estimatedMinutes}
              onChange={(event) =>
                setScheduleForm({
                  ...scheduleForm,
                  estimatedMinutes: event.target.value,
                })
              }
              placeholder="Optional"
            />

            <div className="schedule-modal-actions">
              <button
                type="button"
                className="schedule-cancel-button"
                onClick={closeScheduleForm}
                disabled={savingSchedule}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="add-schedule-button"
                disabled={savingSchedule}
              >
                {savingSchedule
                  ? 'Saving...'
                  : editingTask
                    ? 'Update Schedule'
                    : 'Create Schedule'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  )
}

export default Habits
