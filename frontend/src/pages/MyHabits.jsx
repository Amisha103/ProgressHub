import { useState } from 'react'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import HabitForm from '../components/habits/HabitForm'
import HabitList from '../components/habits/HabitList'
import { useSharedHabits } from '../context/HabitsContext'
import habitService from '../services/habitService'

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
                Scheduled steps from your saved Steppie roadmaps.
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
                  <h3 className="font-semibold text-slate-800">
                    {roadmap.roadmapGoal}
                  </h3>

                  {roadmap.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-wrap items-start justify-between gap-3 border-t border-slate-100 pt-3"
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
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleRoadmapTask(task.id)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {task.status === 'COMPLETED'
                          ? 'Mark incomplete'
                          : 'Mark complete'}
                      </button>
                    </div>
                  ))}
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