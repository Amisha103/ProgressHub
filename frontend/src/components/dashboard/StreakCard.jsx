
import { Flame, Trophy, Sparkles } from 'lucide-react'

function StreakCard({ currentStreak = 0, bestStreak = 0 }) {
  const getMessage = () => {
    if (currentStreak === 0) {
      return 'Start today! Every small step counts.'
    }

    if (currentStreak >= 30) {
      return "Amazing consistency! You're building a lasting habit."
    }

    if (currentStreak >= 7) {
      return "Fantastic work! Keep your momentum going."
    }

    return "Great start! Keep showing up every day."
  }

  return (
    <section className="dashboard-card streak-card">
      <div className="streak-heading">
        <div>
          <h3>Your Streaks</h3>
          <p>Consistency creates progress.</p>
        </div>

        <div className="streak-sparkle">
          <Sparkles size={21} />
        </div>
      </div>

      <div className="streak-items">
        <div className="streak-item current-streak">
          <div className="streak-icon current-streak-icon">
            <Flame size={25} />
          </div>

          <div className="streak-info">
            <strong>{currentStreak}</strong>
            <span>Current streak</span>
            <small>Days in a row</small>
          </div>
        </div>

        <div className="streak-item best-streak">
          <div className="streak-icon best-streak-icon">
            <Trophy size={25} />
          </div>

          <div className="streak-info">
            <strong>{bestStreak}</strong>
            <span>Best streak</span>
            <small>Personal record</small>
          </div>
        </div>
      </div>

      <div className="streak-message">
        <span className="streak-message-icon">🔥</span>
        <p>{getMessage()}</p>
      </div>
    </section>
  )
}

export default StreakCard
