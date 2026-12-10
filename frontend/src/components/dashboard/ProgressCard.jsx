
import { Target } from 'lucide-react'

function ProgressCard({ completed, total }) {
  const percentage = total > 0
    ? Math.round((completed / total) * 100)
    : 0

  return (
    <section className="dashboard-card progress-card">
      <div className="dashboard-card-header">
        <div>
          <h3>Today's Progress</h3>
          <p>Keep moving forward!</p>
        </div>

        <div className="progress-icon">
          <Target size={22} />
        </div>
      </div>

      <div className="progress-summary">
        <div>
          <span className="progress-percentage">{percentage}%</span>
          <p>Daily completion</p>
        </div>

        <div className="progress-count">
          <strong>{completed}/{total}</strong>
          <span>Tasks completed</span>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Daily task completion"
      >
        <div
          className="progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="progress-message">
        {percentage === 100 && total > 0
          ? "Amazing! You've completed everything today!"
          : percentage >= 50
            ? "You're doing great. Keep it up!"
            : "Every small step counts. You've got this!"}
      </p>
    </section>
  )
}

export default ProgressCard
