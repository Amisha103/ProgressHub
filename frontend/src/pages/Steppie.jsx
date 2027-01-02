import { useSyncExternalStore } from 'react'
import { getState, subscribe, update } from '../components/steppie/chatStore'
import shortTitle from '../utils/shortTitle'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Clock,
  ChevronDown,
  BookOpen,
  CalendarPlus,
  CalendarCheck,
  Eye,
  Plus,
  Pencil,
  X,
  Save,
  Target,
} from 'lucide-react'

import steppieService from '../services/steppieService'
import scheduleService from '../services/scheduleService'
import SteppieChat from '../components/steppie/SteppieChat'
import ScheduleOptions, { defaultSchedule } from '../components/steppie/ScheduleOptions'
import '../styles/steppie.css'

function Steppie() {
  const navigate = useNavigate()

  const [roadmaps, setRoadmaps] = useState([])
  const [selectedRoadmap, setSelectedRoadmap] = useState(null)

  const [loading, setLoading] = useState(true)
  const [schedule, setSchedule] = useState(defaultSchedule)
  const [scheduling, setScheduling] = useState(false)
  const [checkingSchedule, setCheckingSchedule] = useState(false)
  const [savingStep, setSavingStep] = useState(false)
  const [reorderingSteps, setReorderingSteps] = useState(false)

  const [scheduledTasks, setScheduledTasks] = useState([])
  const [error, setError] = useState('')
  const [scheduleMessage, setScheduleMessage] = useState('')

  const [showStepForm, setShowStepForm] = useState(false)
  const [editingStep, setEditingStep] = useState(null)
  const [draggedStepId, setDraggedStepId] = useState(null)

  const [stepForm, setStepForm] = useState({
    title: '',
    description: '',
  })

  useEffect(() => {
    loadRoadmaps()
  }, [])

  const loadRoadmaps = async () => {
    try {
      setError('')

      const data = await steppieService.getRoadmaps()
      setRoadmaps(data || [])

      if (data?.length > 0) {
        setSelectedRoadmap((previous) => {
          if (!previous) return data[0]

          return data.find((item) => item.id === previous.id) || data[0]
        })
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your roadmaps.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!selectedRoadmap?.id) {
      setScheduledTasks([])
      return
    }

    checkScheduledTasks(selectedRoadmap.id)
  }, [selectedRoadmap?.id])

  const checkScheduledTasks = async (roadmapId) => {
    try {
      setCheckingSchedule(true)

      const tasks = await scheduleService.getTasksForRoadmap(roadmapId)
      setScheduledTasks(tasks || [])
    } catch (err) {
      console.error('Unable to check scheduled tasks:', err)
      setScheduledTasks([])
    } finally {
      setCheckingSchedule(false)
    }
  }

  const [view, setView] = useState('chat')

  // Show a roadmap that finished generating, even if it did so while you were away
  const { lastRoadmap } = useSyncExternalStore(subscribe, getState)

  useEffect(() => {
    if (!lastRoadmap) return
    setRoadmaps((previous) => [
      lastRoadmap,
      ...previous.filter((item) => item.id !== lastRoadmap.id),
    ])
    setSelectedRoadmap(lastRoadmap)
    setView('roadmaps')
    update({ lastRoadmap: null })
  }, [lastRoadmap])

  const handleScheduleRoadmap = async () => {
    if (!selectedRoadmap) return

    try {
      setScheduling(true)
      setError('')
      setScheduleMessage('')

      const tasks = await scheduleService.scheduleRoadmap(
        selectedRoadmap.id,
        schedule.startDate,
        schedule.days
      )

      setScheduledTasks(tasks || [])

      setScheduleMessage(
        `Success! ${tasks.length} roadmap tasks are in your schedule.`
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to add this roadmap to your schedule. Please try again.'
      )
    } finally {
      setScheduling(false)
    }
  }

  // Open form for adding a new step.
  // New steps automatically go into the last existing week.
  const openAddStepForm = () => {
    setEditingStep(null)

    setStepForm({
      title: '',
      description: '',
    })

    setShowStepForm(true)
    setError('')
  }

  // Open form for editing an existing step.
  const openEditStepForm = (step) => {
    setEditingStep(step)

    setStepForm({
      title: step.title || '',
      description: step.description || '',
    })

    setShowStepForm(true)
    setError('')
  }

  const handleDeleteStep = async (step) => {
  if (!window.confirm(`Delete "${step.title}" and its scheduled task?`)) return

  const roadmapId = selectedRoadmap.id
  try {
    setError('')
    await steppieService.deleteStep(roadmapId, step.id)
    await loadRoadmaps()
    await checkScheduledTasks(roadmapId)
    setScheduleMessage('Roadmap step deleted.')
  } catch (err) {
    setError(err.response?.data?.message || 'Unable to delete this step.')
  }
}

  const handleStepFormChange = (event) => {
    const { name, value } = event.target

    setStepForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Save a new step or update an existing step.
  const handleSaveStep = async (event) => {
    event.preventDefault()

    if (!selectedRoadmap) return

    if (!stepForm.title.trim()) {
      setError('Please enter a step title.')
      return
    }

    const existingSteps = selectedRoadmap.steps || []

    const lastWeek = Math.max(
      1,
      ...existingSteps.map(
        (step) => Number(step.weekNumber) || 1
      )
    )

    const stepData = {
      weekNumber: Number(
        editingStep?.weekNumber ?? lastWeek
      ),
      title: stepForm.title.trim(),
      description: stepForm.description.trim(),
      estimatedMinutes: editingStep?.estimatedMinutes ?? null,
    }

    // Preserve the existing position when editing.
    if (editingStep) {
      stepData.position = Number(editingStep.position) || 1
    }

    try {
      setSavingStep(true)
      setError('')
      setScheduleMessage('')

      if (editingStep) {
        await steppieService.updateStep(
          selectedRoadmap.id,
          editingStep.id,
          stepData
        )
      } else {
        await steppieService.createStep(
          selectedRoadmap.id,
          stepData
        )
      }

      const updatedRoadmaps = await steppieService.getRoadmaps()

      setRoadmaps(updatedRoadmaps || [])

      const updatedRoadmap = updatedRoadmaps.find(
        (roadmap) => roadmap.id === selectedRoadmap.id
      )

      if (updatedRoadmap) {
        setSelectedRoadmap(updatedRoadmap)
      }

      setShowStepForm(false)
      setEditingStep(null)

      setScheduleMessage(
        editingStep
          ? 'Roadmap step updated successfully.'
          : 'New roadmap step added successfully.'
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save this roadmap step.'
      )
    } finally {
      setSavingStep(false)
    }
  }

  // Save a new order for steps within the same week.
  const handleStepDrop = async (event, week, targetStepId) => {
    event.preventDefault()

    if (!draggedStepId || !selectedRoadmap || reorderingSteps) {
      return
    }

    if (draggedStepId === targetStepId) {
      setDraggedStepId(null)
      return
    }

    const weekSteps = (selectedRoadmap.steps || [])
      .filter(
        (step) => Number(step.weekNumber) === Number(week)
      )
      .sort((a, b) => a.position - b.position)

    const reorderedSteps = [...weekSteps]

    const draggedIndex = reorderedSteps.findIndex(
      (step) => step.id === draggedStepId
    )

    const targetIndex = reorderedSteps.findIndex(
      (step) => step.id === targetStepId
    )

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedStepId(null)
      return
    }

    const [movedStep] = reorderedSteps.splice(draggedIndex, 1)

    reorderedSteps.splice(targetIndex, 0, movedStep)

    const stepIds = reorderedSteps.map((step) => step.id)

    try {
      setReorderingSteps(true)
      setError('')
      setScheduleMessage('')

      await steppieService.reorderSteps(
        selectedRoadmap.id,
        week,
        stepIds
      )

      const updatedRoadmaps = await steppieService.getRoadmaps()

      setRoadmaps(updatedRoadmaps || [])

      const updatedRoadmap = updatedRoadmaps.find(
        (roadmap) => roadmap.id === selectedRoadmap.id
      )

      if (updatedRoadmap) {
        setSelectedRoadmap(updatedRoadmap)
      }

      setScheduleMessage('Step order updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to reorder steps. Please try again.'
      )

      // Reload the saved order if the request fails.
      try {
        const updatedRoadmaps = await steppieService.getRoadmaps()

        setRoadmaps(updatedRoadmaps || [])

        const updatedRoadmap = updatedRoadmaps.find(
          (roadmap) => roadmap.id === selectedRoadmap.id
        )

        if (updatedRoadmap) {
          setSelectedRoadmap(updatedRoadmap)
        }
      } catch (reloadError) {
        console.error('Unable to reload roadmap:', reloadError)
      }
    } finally {
      setReorderingSteps(false)
      setDraggedStepId(null)
    }
  }

  const groupedSteps = selectedRoadmap?.steps?.reduce(
    (groups, step) => {
      const week = step.weekNumber

      if (!groups[week]) {
        groups[week] = []
      }

      groups[week].push(step)

      return groups
    },
    {}
  ) || {}

  const isScheduled = scheduledTasks.length > 0

  return (
    <div className="steppie-page" data-view={view}>
      <div className="steppie-tabs">
        <button type="button" onClick={() => setView(view === 'chat' ? 'roadmaps' : 'chat')}>
          {view === 'chat' ? 'My roadmaps' : 'Back to chat'}
        </button>
      </div>
      <div className="steppie-header">
        <div className="steppie-heading-icon">
          <Sparkles size={25} />
        </div>

        <div>
          <h2>Steppie AI</h2>
          <p>Your personal AI learning and goal companion.</p>
        </div>
      </div>

      <section className="steppie-generator">
        <div className="steppie-generator-content">
          <span className="steppie-eyebrow">
            <Sparkles size={14} />
            YOUR PERSONAL AI PLANNER
          </span>

          <h3>Big goals start with small steps.</h3>

          <p>
            Tell Steppie what you want to achieve.
            We'll turn your goal into a practical roadmap.
          </p>

          <SteppieChat />
        </div>
      </section>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      {scheduleMessage && (
        <div className="schedule-success" role="status">
          {scheduleMessage}
        </div>
      )}

      <div className="steppie-content">
        <section className="steppie-roadmaps">
          <div className="steppie-section-header">
            <div>
              <h3>Your Roadmaps</h3>
              <p>Your saved goals and learning journeys.</p>
            </div>

            <span className="steppie-roadmap-count">
              {roadmaps.length}
            </span>
          </div>

          {loading ? (
            <div className="page-placeholder">
              Loading your roadmaps...
            </div>
          ) : roadmaps.length === 0 ? (
            <div className="steppie-empty">
              <BookOpen size={30} />
              <h4>No roadmaps yet</h4>
              <p>
                Tell Steppie your goal above to create your first roadmap.
              </p>
            </div>
          ) : (
            <div className="steppie-roadmap-list">
              {roadmaps.map((roadmap) => (
                <button
                  key={roadmap.id}
                  className={`steppie-roadmap-item ${
                    selectedRoadmap?.id === roadmap.id ? 'active' : ''
                  }`}
                  onClick={() => {
                    setSelectedRoadmap(roadmap)
                    setScheduleMessage('')
                    setError('')
                    setShowStepForm(false)
                  }}
                >
                  <div className="steppie-roadmap-item-icon">
                    <Target size={19} />
                  </div>

                  <div className="steppie-roadmap-item-details">
                    <strong>{shortTitle(roadmap.title)}</strong>
                    <span>{roadmap.steps?.length || 0} steps</span>
                  </div>

                  <ChevronDown size={17} />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="steppie-roadmap-view">
          {selectedRoadmap ? (
            <>
              <div className="steppie-selected-header">
                <div>
                  <span className="steppie-eyebrow">
                    <Sparkles size={13} />
                    YOUR AI ROADMAP
                  </span>

                  <h3 title={selectedRoadmap.goal}>{shortTitle(selectedRoadmap.title)}</h3>
                                  </div>

                {isScheduled && (() => {
                  const done = scheduledTasks.filter(
                    (task) => task.status === 'COMPLETED' && task.roadmapStepId
                  ).length
                  const total = selectedRoadmap.steps?.length || 0
                  const percent = total ? Math.min(100, Math.round((done / total) * 100)) : 0

                  return (
                    <div className="roadmap-progress">
                      <progress value={percent} max="100" aria-label="Roadmap progress" />
                      <span>{done} of {total} steps done ({percent}%)</span>
                    </div>
                  )
                })()}

                <div className="steppie-roadmap-actions">
                  {checkingSchedule ? (
                    <button
                      type="button"
                      className="steppie-schedule-button"
                      disabled
                    >
                      Checking schedule...
                    </button>
                  ) : isScheduled ? (
                    <>
                      <button
                        type="button"
                        className="steppie-scheduled-button"
                        disabled
                      >
                        <CalendarCheck size={17} />
                        Already Scheduled
                      </button>

                      <button
                        type="button"
                        className="steppie-view-schedule-button"
                    onClick={() =>
  navigate(`/habits?roadmapId=${selectedRoadmap.id}`)
}
                      >
                        <Eye size={17} />
                        View Scheduled Tasks
                      </button>
                    </>
                  ) : (
                    <>
                    <ScheduleOptions value={schedule} onChange={setSchedule} />
                    <button
                      type="button"
                      className="steppie-schedule-button"
                      onClick={handleScheduleRoadmap}
                      disabled={
                        scheduling ||
                        !selectedRoadmap.steps?.length
                      }
                    >
                      <CalendarPlus size={17} />
                      {scheduling
                        ? 'Adding to schedule...'
                        : 'Add to My Schedule'}
                    </button>
                    </>
                  )}
                </div>
              </div>

              <div className="steppie-roadmap-toolbar">
                <div>
                  <strong>
                    {selectedRoadmap.steps?.length || 0} roadmap steps
                  </strong>
                  <span>Edit existing steps or add your own.</span>
                </div>
                   
                <button
                  type="button"
                  className="steppie-add-step-button"
                  onClick={openAddStepForm}
                >
                  <Plus size={17} />
                  Add Step
                </button>
              </div>

              {showStepForm && (
                <form
                  className="steppie-step-form"
                  onSubmit={handleSaveStep}
                >
                  <div className="steppie-step-form-header">
                    <h4>
                      {editingStep ? 'Edit Roadmap Step' : 'Add New Step'}
                    </h4>

                    <button
                      type="button"
                      onClick={() => {
                        setShowStepForm(false)
                        setEditingStep(null)
                      }}
                      aria-label="Close step form"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <label>
                    Step title
                    <input
                      name="title"
                      value={stepForm.title}
                      onChange={handleStepFormChange}
                      placeholder="Enter step title"
                      maxLength={300}
                      required
                    />
                  </label>

                  <label>
                    Description
                    <textarea
                      name="description"
                      value={stepForm.description}
                      onChange={handleStepFormChange}
                      placeholder="Describe what you need to accomplish..."
                      maxLength={2000}
                      rows={4}
                    />
                  </label>

                  <div className="steppie-step-form-actions">
                    <button
                      type="button"
                      className="steppie-cancel-button"
                      onClick={() => {
                        setShowStepForm(false)
                        setEditingStep(null)
                      }}
                      disabled={savingStep}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="steppie-save-step-button"
                      disabled={savingStep}
                    >
                      <Save size={16} />
                      {savingStep ? 'Saving...' : 'Save Step'}
                    </button>
                  </div>
                </form>
              )}

              <div className="steppie-weeks">
                {Object.entries(groupedSteps)
                  .sort(([a], [b]) => Number(a) - Number(b))
                  .map(([week, steps], weekIndex) => (
                    <details
                      className="steppie-week"
                      key={`${selectedRoadmap.id}-${week}`}
                      open={weekIndex === 0}
                    >
                      <summary className="steppie-week-heading">
                        <h4>Week {week}</h4>
                        <span>{steps.length} steps</span>
                      </summary>

                      <div className="steppie-steps">
                        {[...steps]
                          .sort((a, b) => a.position - b.position)
                          .map((step, index) => (
                            <article
                              className={`steppie-step ${
                                draggedStepId === step.id
                                  ? 'steppie-step-dragging'
                                  : ''
                              }`}
                              key={step.id}
                              draggable={!reorderingSteps}
                              onDragStart={(event) => {
                                setDraggedStepId(step.id)
                                event.dataTransfer.effectAllowed = 'move'
                                event.dataTransfer.setData(
                                  'text/plain',
                                  String(step.id)
                                )
                              }}
                              onDragOver={(event) => {
                                event.preventDefault()
                                event.dataTransfer.dropEffect = 'move'
                              }}
                              onDrop={(event) =>
                                handleStepDrop(event, week, step.id)
                              }
                              onDragEnd={() => setDraggedStepId(null)}
                            >
                              <div className="steppie-step-number">
                                {index + 1}
                              </div>

                              <div className="steppie-step-content">
                                <h5>{step.title}</h5>
                                {step.description && (
                                  <details className="step-details">
                                    <summary>Details</summary>
                                    <p>{step.description}</p>
                                  </details>
                                )}

                                {step.estimatedMinutes && (
                                  <span className="steppie-step-time">
                                    <Clock size={13} />
                                    {step.estimatedMinutes} minutes
                                  </span>
                                )}
                              </div>

                              <button
                                type="button"
                                className="steppie-edit-step-button"
                                onClick={() => openEditStepForm(step)}
                                aria-label={`Edit ${step.title}`}
                                title="Edit step"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
  type="button"
  className="steppie-edit-step-button"
  onClick={() => handleDeleteStep(step)}
  aria-label={`Delete ${step.title}`}
  title="Delete step"
>
  <X size={16} />
</button>
                            </article>
                          ))}
                      </div>
                    </details>
                  ))}
              </div>
            </>
          ) : (
            <div className="steppie-select-empty">
              <BookOpen size={35} />
              <h3>Your roadmap will appear here</h3>
              <p>
                Generate a new roadmap or select one from your saved roadmaps.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Steppie