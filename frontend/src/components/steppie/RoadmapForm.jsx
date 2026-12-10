
import { useState } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'

function RoadmapForm({ onSubmit, onClose }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [steps, setSteps] = useState([''])

  const handleStepChange = (index, value) => {
    setSteps((previous) =>
      previous.map((step, i) =>
        i === index ? value : step
      )
    )
  }

  const addStep = () => {
    setSteps((previous) => [...previous, ''])
  }

  const removeStep = (index) => {
    setSteps((previous) =>
      previous.filter((_, i) => i !== index)
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const cleanedSteps = steps
      .map((step) => step.trim())
      .filter(Boolean)

    if (!title.trim() || cleanedSteps.length === 0) {
      return
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      icon: '🎯',
      steps: cleanedSteps.map((step, index) => ({
        id: Date.now() + index,
        title: step,
        completed: false,
      })),
    })
  }

  return (
    <div className="roadmap-form-overlay">
      <div className="roadmap-form-card">
        <div className="roadmap-form-header">
          <div>
            <h2>Create a Roadmap</h2>
            <p>Break your goal into smaller steps.</p>
          </div>

          <button
            type="button"
            className="roadmap-form-close"
            onClick={onClose}
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="roadmap-form-field">
            <label htmlFor="roadmap-title">Goal title</label>
            <input
              id="roadmap-title"
              type="text"
              placeholder="e.g. Learn React"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>

          <div className="roadmap-form-field">
            <label htmlFor="roadmap-description">
              Description
            </label>
            <textarea
              id="roadmap-description"
              placeholder="What do you want to achieve?"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
            />
          </div>

          <div className="roadmap-steps-heading">
            <label>Roadmap steps</label>

            <button
              type="button"
              className="roadmap-add-step"
              onClick={addStep}
            >
              <Plus size={16} />
              Add step
            </button>
          </div>

          <div className="roadmap-form-steps">
            {steps.map((step, index) => (
              <div className="roadmap-form-step" key={index}>
                <span>{index + 1}.</span>

                <input
                  type="text"
                  placeholder={`Step ${index + 1}`}
                  value={step}
                  onChange={(event) =>
                    handleStepChange(index, event.target.value)
                  }
                />

                {steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    aria-label={`Remove step ${index + 1}`}
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="roadmap-form-actions">
            <button
              type="button"
              className="roadmap-cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="roadmap-save-button"
            >
              Create Roadmap
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RoadmapForm
