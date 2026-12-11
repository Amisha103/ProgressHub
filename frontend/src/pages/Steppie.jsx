
import { useEffect, useState } from 'react'
import {
  Sparkles,
  Target,
  Clock,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Plus,
} from 'lucide-react'

import steppieService from '../services/steppieService'
import '../styles/steppie.css'
function Steppie() {
  const [goal, setGoal] = useState('')
  const [roadmaps, setRoadmaps] = useState([])
  const [selectedRoadmap, setSelectedRoadmap] = useState(null)

  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadRoadmaps = async () => {
      try {
        setError('')

        const data = await steppieService.getRoadmaps()
        setRoadmaps(data)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your roadmaps.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadRoadmaps()
  }, [])

  const handleGenerate = async (event) => {
    event.preventDefault()

    if (!goal.trim()) {
      setError('Please enter a goal first.')
      return
    }

    try {
      setGenerating(true)
      setError('')

      const newRoadmap =
        await steppieService.generateRoadmap(goal.trim())

      setRoadmaps((previous) => [
        newRoadmap,
        ...previous,
      ])

      setSelectedRoadmap(newRoadmap)
      setGoal('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to generate your roadmap. Please try again.'
      )
    } finally {
      setGenerating(false)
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

  return (
    <div className="steppie-page">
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

          <form onSubmit={handleGenerate}>
            <div className="steppie-goal-input">
              <Target size={19} />

              <input
                type="text"
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
                placeholder="Example: I want to learn React..."
                maxLength={500}
                disabled={generating}
              />
            </div>

            <button
              type="submit"
              className="steppie-generate-button"
              disabled={generating || !goal.trim()}
            >
              <Sparkles size={17} />

              {generating
                ? 'Generating roadmap...'
                : 'Generate my roadmap'}
            </button>
          </form>
        </div>
      </section>

      {error && (
        <div className="auth-error" role="alert">
          {error}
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
                Enter a goal above and let Steppie
                create your first roadmap.
              </p>
            </div>
          ) : (
            <div className="steppie-roadmap-list">
              {roadmaps.map((roadmap) => (
                <button
                  key={roadmap.id}
                  className={`steppie-roadmap-item ${
                    selectedRoadmap?.id === roadmap.id
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => setSelectedRoadmap(roadmap)}
                >
                  <div className="steppie-roadmap-item-icon">
                    <Target size={19} />
                  </div>

                  <div className="steppie-roadmap-item-details">
                    <strong>{roadmap.title}</strong>

                    <span>
                      {roadmap.steps?.length || 0} steps
                    </span>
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

                  <h3>{selectedRoadmap.title}</h3>

                  <p>{selectedRoadmap.goal}</p>
                </div>
              </div>

              <div className="steppie-weeks">
                {Object.entries(groupedSteps)
                  .sort(([a], [b]) => Number(a) - Number(b))
                  .map(([week, steps]) => (
                    <div
                      className="steppie-week"
                      key={week}
                    >
                      <div className="steppie-week-heading">
                        <h4>Week {week}</h4>

                        <span>
                          {steps.length} steps
                        </span>
                      </div>

                      <div className="steppie-steps">
                        {steps
                          .sort(
                            (a, b) => a.position - b.position
                          )
                          .map((step) => (
                            <article
                              className="steppie-step"
                              key={step.id}
                            >
                              <div className="steppie-step-number">
                                {step.position}
                              </div>

                              <div className="steppie-step-content">
                                <h5>{step.title}</h5>

                                <p>{step.description}</p>

                                {step.estimatedMinutes && (
                                  <span className="steppie-step-time">
                                    <Clock size={13} />
                                    {step.estimatedMinutes} minutes
                                  </span>
                                )}
                              </div>
                            </article>
                          ))}
                      </div>
                    </div>
                  ))}
              </div>
            </>
          ) : (
            <div className="steppie-select-empty">
              <BookOpen size={35} />

              <h3>Your roadmap will appear here</h3>

              <p>
                Generate a new roadmap or select one
                from your saved roadmaps.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Steppie
