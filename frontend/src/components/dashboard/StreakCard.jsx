
import { Flame, Trophy } from 'lucide-react'

function StreakCard({ currentStreak, bestStreak }) {
  return (
    <section className="dashboard-card streak-card">
      <div className="dashboard-card-header">
        <div>
          <h3>Your Streaks</h3>
          <p>Consistency creates progress.</p>
        </div>
      </div>

      <div className="streak-items">
        <div className="streak-item">
          <div className="streak-icon current-streak-icon">
            <Flame size={23} />
          </div>

          <div className="streak-info">
            <strong>{currentStreak} days</strong>
            <span>Current streak</span>
          </div>
        </div>

        <div className="streak-item">
          <div className="streak-icon best-streak-icon">
            <Trophy size={23} />
          </div>

          <div className="streak-info">
            <strong>{bestStreak} days</strong>
            <span>Best streak</span>
          </div>
        </div>
      </div>

      <p className="streak-message">
        Keep showing up every day. You're building something great!
      </p>
    </section>
  )
}

export default StreakCard

