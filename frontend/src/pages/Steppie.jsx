
import { useState } from 'react'
import { Plus, Sparkles, Map } from 'lucide-react'

import RoadmapCard from '../components/steppie/RoadmapCard'
import RoadmapForm from '../components/steppie/RoadmapForm'

function Steppie() {
  const [roadmaps, setRoadmaps] = useState([
    {
      id: 1,
      title: 'Learn React',
      description: 'Build a strong foundation in React development.',
      icon: '⚛️',
      steps: [
        { id: 1, title: 'Understand JSX and components', completed: true },
        { id: 2, title: 'Learn props and state', completed: true },
        { id: 3, title: 'Understand React hooks', completed: false },
        { id: 4, title: 'Build a small project', completed: false },
      ],
    },
    {
      id: 2,
      title: 'Improve Daily Fitness',
      description: 'Build a healthier and more active lifestyle.',
      icon: '🏃',
      steps: [
        { id: 5, title: 'Create a workout routine', completed: true },
        { id: 6, title: 'Exercise for 20 minutes daily', completed: false },
        { id: 7, title: 'Track weekly progress', completed: false },
      ],
    },
  ])

  const [showForm, setShowForm] = useState(false)

  const handleAddRoadmap = (roadmapData) => {
    setRoadmaps((previous) => [
      ...previous,
      {
        ...roadmapData,
        id: Date.now(),
      },
    ])

    setShowForm(false)
  }

  const handleToggleStep = (roadmapId, stepId) => {
    setRoadmaps((previous) =>
      previous.map((roadmap) =>
        roadmap.id === roadmapId
          ? {
              ...roadmap,
              steps: roadmap.steps.map((step) =>
                step.id === stepId
                  ? { ...step, completed: !step.completed }
                  : step
              ),
            }
          : roadmap
      )
    )
  }

  const handleDeleteRoadmap = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this roadmap?'
    )

    if (confirmed) {
      setRoadmaps((previous) =>
        previous.filter((roadmap) => roadmap.id !== id)
      )
    }
  }

  return (
    <div className="steppie-page">
      <div className="steppie-welcome">
        <div className="steppie-welcome-icon">
          <Sparkles size={25} />
        </div>

        <div>
          <h2>Meet Steppie!</h2>
          <p>
            Turn your big goals into small, achievable steps.
          </p>
        </div>
      </div>

      <div className="steppie-page-header">
        <div>
          <h2>My Roadmaps</h2>
          <p>
            Stay focused and make progress one step at a time.
          </p>
        </div>

        <button
          className="create-roadmap-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          <span>New Roadmap</span>
        </button>
      </div>

      <div className="steppie-summary">
        <div>
          <Map size={19} />
          <span>{roadmaps.length} active roadmaps</span>
        </div>
      </div>

      <div className="roadmaps-list">
        {roadmaps.length > 0 ? (
          roadmaps.map((roadmap) => (
            <RoadmapCard
              key={roadmap.id}
              roadmap={roadmap}
              onToggleStep={handleToggleStep}
              onDelete={handleDeleteRoadmap}
            />
          ))
        ) : (
          <div className="steppie-empty">
            <Sparkles size={30} />
            <h3>No roadmaps yet</h3>
            <p>Create your first roadmap and start making progress!</p>
          </div>
        )}
      </div>

      {showForm && (
        <RoadmapForm
          onSubmit={handleAddRoadmap}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  )
}

export default Steppie
