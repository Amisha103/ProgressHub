import { useState } from 'react'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import HabitForm from '../components/habits/HabitForm'
import HabitList from '../components/habits/HabitList'
import { useSharedHabits } from '../context/HabitsContext'
import habitService from '../services/habitService'
import steppieScheduledTaskService from '../services/steppieScheduledTaskService'

function todayAsDateInput() {
  const today = new Date()
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  )
  return localDate.toISOString().slice(0, 10)
}

export default function MyHabits() {
  const {
    habits,
    roadmapTasks,
    completedIds,
    streaks,
    addHabit,
    deleteHabit,
    toggleHabit,
    toggleRoadmapTask,
    loading,
    error,
    loadHabits,
  } = useSharedHabits()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [archiveError, setArchiveError] = useState('')
  const [taskError, setTaskError] = useState('')
  const [addingToRoadmapId, setAddingToRoadmapId] = useState(null)
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [savingTask, setSavingTask] = useState(false)
  const [deletingTaskId, setDeletingTaskId] = useState(null)

  const [customTask, setCustomTask] = useState({
    title: '',
    description: '',
    estimatedMinutes: '',
    scheduledDate: todayAsDateInput(),
  })

  async function handleAddHabit(habitData) {
    setFormError('')

    try {
      const createdHabit = await habitService.create(habitData)

      addHabit({
        ...createdHabit,
        category: createdHabit.categoryName || 'General',
        time: createdHabit.reminderTime || '',
      })

      setIsModalOpen(false)
    } catch (err) {
      setFormError(err.message || 'Could not create habit.')
      throw err
    }
  }

  async function handleDeleteHabit(id) {
    setArchiveError('')

    try {
      await deleteHabit(id)
    } catch (err) {
      setArchiveError(err.message || 'Could not archive habit.')
    }
  }

  function handleCloseModal() {
    setIsModalOpen(false)
    setFormError('')
  }

  function openCustomTaskForm(roadmapId) {
    setTaskError('')
    setEditingTaskId(null)

    setCustomTask({
      title: '',
      description: '',
      estimatedMinutes: '',
      scheduledDate: todayAsDateInput(),
    })

    setAddingToRoadmapId(roadmapId)
  }

  function openEditTaskForm(task, roadmapId) {
    setTaskError('')
    setAddingToRoadmapId(roadmapId)
    setEditingTaskId(task.id)

    setCustomTask({
      title: task.title || '',
      description: task.description || '',
      estimatedMinutes: task.estimatedMinutes ?? '',
      scheduledDate: task.scheduledDate || todayAsDateInput(),
    })
  }

  async function handleSaveCustomTask(event, roadmapId) {
    event.preventDefault()
    setTaskError('')
    setSavingTask(true)

    const taskData = {
      title: customTask.title.trim(),
      description: customTask.description.trim(),
      estimatedMinutes: customTask.estimatedMinutes
        ? Number(customTask.estimatedMinutes)
        : null,
      scheduledDate: customTask.scheduledDate,
    }

    try {
      if (editingTaskId !== null) {
        await steppieScheduledTaskService.updateCustomTask(
          editingTaskId,
          taskData
        )
      } else {
        await steppieScheduledTaskService.createCustomTask(
          roadmapId,
          taskData
        )
      }

      setAddingToRoadmapId(null)
      setEditingTaskId(null)
      await loadHabits()
    } catch (err) {
      setTaskError(
        err.message ||
          (editingTaskId !== null
            ? 'Could not update scheduled task.'
            : 'Could not create scheduled task.')
      )
    } finally {
      setSavingTask(false)
    }
  }

  async function handleDeleteScheduledTask(taskId) {
    setTaskError('')
    setDeletingTaskId(taskId)

    try {
      await steppieScheduledTaskService.deleteScheduledTask(taskId)
      await loadHabits()
    } catch (err) {
      setTaskError(err.message || 'Could not delete scheduled task.')
    } finally {
      setDeletingTaskId(null)
    }
  }

  function closeCustomTaskForm() {
    setAddingToRoadmapId(null)
    setEditingTaskId(null)
    setTaskError('')
  }

  const tasksByRoadmap = roadmapTasks.reduce((groups, task) => {
    const key = task.roadmapId

    if (!groups[key]) {
      groups[key] = {
        roadmapId: task.roadmapId,
        roadmapGoal: task.roadmapGoal || `Roadmap ${task.roadmapId}`,
        tasks: [],
      }
    }

    groups[key].tasks.push(task)
    return groups
  }, {})

  const roadmapGroups = Object.values(tasksByRoadmap)

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Your daily routines
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            You have {habits.length}{' '}
            {habits.length === 1 ? 'habit' : 'habits'}.
          </p>
        </div>

        <Button
          onClick={() => {
            setFormError('')
            setIsModalOpen(true)
          }}
        >
          + Add Habit
        </Button>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={loadHabits}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {archiveError && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          {archiveError}
        </p>
      )}

      {taskError && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          {taskError}
        </p>
      )}

      {loading ? (
        <p className="rounded-xl bg-white p-6 text-sm text-slate-500">
          Loading your habits...
        </p>
      ) : (
        <>
          <HabitList
            habits={habits}
            completedIds={completedIds}
            streaks={streaks}
            onToggle={toggleHabit}
            onDelete={handleDeleteHabit}
          />

          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Roadmap tasks
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Scheduled steps and custom tasks for your saved Steppie roadmaps.
              </p>
            </div>

            {roadmapGroups.length === 0 ? (
              <p className="rounded-xl bg-white p-6 text-sm text-slate-500">
                No roadmap tasks have been scheduled yet.
              </p>
            ) : (
              roadmapGroups.map((roadmap) => (
                <div
                  key={roadmap.roadmapId}
                  className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold text-slate-800">
                      {roadmap.roadmapGoal}
                    </h3>

                    <button
                      type="button"
                      onClick={() => openCustomTaskForm(roadmap.roadmapId)}
                      className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                    >
                      + Add task
                    </button>
                  </div>

                  {addingToRoadmapId === roadmap.roadmapId && (
                    <form
                      onSubmit={(event) =>
                        handleSaveCustomTask(event, roadmap.roadmapId)
                      }
                      className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
                    >
                      <h4 className="font-medium text-slate-800">
                        {editingTaskId !== null
                          ? 'Edit custom task'
                          : 'Add a custom task'}
                      </h4>

                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-slate-700">
                          Task title
                        </span>

                        <input
                          required
                          maxLength={300}
                          value={customTask.title}
                          onChange={(event) =>
                            setCustomTask((current) => ({
                              ...current,
                              title: event.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                          placeholder="What do you want to do?"
                        />
                      </label>

                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-slate-700">
                          Description
                        </span>

                        <textarea
                          required
                          maxLength={2000}
                          rows={3}
                          value={customTask.description}
                          onChange={(event) =>
                            setCustomTask((current) => ({
                              ...current,
                              description: event.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                          placeholder="Add details"
                        />
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-slate-700">
                            Scheduled date
                          </span>

                          <input
                            required
                            type="date"
                            value={customTask.scheduledDate}
                            onChange={(event) =>
                              setCustomTask((current) => ({
                                ...current,
                                scheduledDate: event.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                          />
                        </label>

                        <label className="block text-sm">
                          <span className="mb-1 block font-medium text-slate-700">
                            Estimated minutes (optional)
                          </span>

                          <input
                            type="number"
                            min="1"
                            value={customTask.estimatedMinutes}
                            onChange={(event) =>
                              setCustomTask((current) => ({
                                ...current,
                                estimatedMinutes: event.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                            placeholder="e.g. 30"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={savingTask}
                          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                          {savingTask
                            ? 'Saving...'
                            : editingTaskId !== null
                              ? 'Save changes'
                              : 'Save task'}
                        </button>

                        <button
                          type="button"
                          onClick={closeCustomTaskForm}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {roadmap.tasks.map((task) => {
                    const isCustomTask = task.stepId == null

                    return (
                      <div
                        key={task.id}
                        role={isCustomTask ? 'button' : undefined}
                        tabIndex={isCustomTask ? 0 : undefined}
                        onClick={() => {
                          if (isCustomTask) {
                            openEditTaskForm(task, roadmap.roadmapId)
                          }
                        }}
                        onKeyDown={(event) => {
                          if (
                            isCustomTask &&
                            (event.key === 'Enter' || event.key === ' ')
                          ) {
                            event.preventDefault()
                            openEditTaskForm(task, roadmap.roadmapId)
                          }
                        }}
                        className={`flex flex-wrap items-start justify-between gap-3 border-t border-slate-100 pt-3 ${
                          isCustomTask
                            ? 'cursor-pointer rounded-lg hover:bg-slate-50'
                            : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <p
                            className={`font-medium ${
                              task.status === 'COMPLETED'
                                ? 'text-slate-400 line-through'
                                : 'text-slate-800'
                            }`}
                          >
                            {task.title}
                          </p>

                          {task.description && (
                            <p className="mt-1 text-sm text-slate-500">
                              {task.description}
                            </p>
                          )}

                          <p className="mt-1 text-xs text-slate-500">
                            Scheduled: {task.scheduledDate || 'Date not set'}
                            {task.estimatedMinutes
                              ? ` · ${task.estimatedMinutes} min`
                              : ''}
                          </p>

                          {isCustomTask && (
                            <p className="mt-1 text-xs text-slate-400">
                              Click to edit
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation()
                              toggleRoadmapTask(task.id)
                            }}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {task.status === 'COMPLETED'
                              ? 'Mark incomplete'
                              : 'Mark complete'}
                          </button>

                          {isCustomTask && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                openEditTaskForm(task, roadmap.roadmapId)
                              }}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Edit
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={deletingTaskId === task.id}
                            onClick={(event) => {
                              event.stopPropagation()
                              handleDeleteScheduledTask(task.id)
                            }}
                            className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                          >
                            {deletingTaskId === task.id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ))
            )}
          </section>
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Create a new habit"
      >
        {formError && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
          >
            {formError}
          </p>
        )}

        <HabitForm
          onSubmit={handleAddHabit}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  )
}