
import { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Trash2,
} from 'lucide-react'

function RoadmapCard({ roadmap, onToggleStep, onDelete }) {
  const [expanded, setExpanded] = useState(true)

  const completedSteps = roadmap.steps.filter(
    (step) => step.completed
  ).length

  const totalSteps = roadmap.steps.length

  const percentage = totalSteps > 0
    ? Math.round((completedSteps / totalSteps) * 100)
    : 0

  return (
    <article className="roadmap-card">
      <div className="roadmap-card-header">
        <div className="roadmap-heading">
          <div className="roadmap-icon">
            {roadmap.icon || '🎯'}
          </div>

          <div>
            <h3>{roadmap.title}</h3>
            <p>{roadmap.description}</p>
          </div>
        </div>

        <div className="roadmap-actions">
          <button
            className="roadmap-icon-button"
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? 'Collapse roadmap' : 'Expand roadmap'}
          >
            {expanded
              ? <ChevronUp size={19} />
              : <ChevronDown size={19} />
            }
          </button>

          <button
            className="roadmap-icon-button roadmap-delete-button"
            onClick={() => onDelete?.(roadmap.id)}
            aria-label="Delete roadmap"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      <div className="roadmap-progress-info">
        <span>{completedSteps} of {totalSteps} steps completed</span>
        <strong>{percentage}%</strong>
      </div>

      <div className="roadmap-progress-track">
        <div
          className="roadmap-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {expanded && (
        <div className="roadmap-steps">
          {roadmap.steps.map((step) => (
            <button
              key={step.id}
              className={`roadmap-step ${step.completed ? 'step-completed' : ''}`}
              onClick={() => onToggleStep?.(roadmap.id, step.id)}
            >
              {step.completed
                ? <CheckCircle2 size={20} />
                : <Circle size={20} />
              }

              <span>{step.title}</span>
            </button>
          ))}

          {totalSteps === 0 && (
            <p className="roadmap-empty">
              No steps added yet.
            </p>
          )}
        </div>
      )}
    </article>
  )
}

export default RoadmapCard
