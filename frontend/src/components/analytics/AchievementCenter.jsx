
import achievementRules from '../../utils/achievementRules'
import '../../styles/achievement.css'

function AchievementCenter({ data }) {
  if (!data) return null

  const earnedAchievements = achievementRules.filter(
    (achievement) => achievement.unlocked(data)
  )

  return (
    <section className="achievement-center">
      <div className="achievement-heading">
        <div>
          <span className="achievement-eyebrow">
            YOUR PERSONAL TROPHY ROOM
          </span>
          <h2>🏆 My Achievements</h2>
          <p>Every achievement here represents something you've accomplished.</p>
        </div>

        <div className="achievement-score">
          <strong>{earnedAchievements.length}</strong>
          <span>Achievements earned</span>
        </div>
      </div>

      {earnedAchievements.length === 0 ? (
        <div className="achievement-empty">
          <div className="achievement-empty-icon">🌱</div>
          <h3>Your journey is just beginning!</h3>
          <p>
            Your achievements will appear here as you build consistency,
            complete habits and reach your roadmap goals.
          </p>
        </div>
      ) : (
        <div className="achievement-grid">
          {earnedAchievements.map((achievement) => (
            <article
              key={achievement.id}
              className="achievement-card unlocked"
            >
              <div className="achievement-icon">
                {achievement.icon}
              </div>

              <div className="achievement-details">
                <h3>{achievement.title}</h3>
                <p>{achievement.description}</p>
                <span className="achievement-requirement">
                  ✓ {achievement.requirement} achieved
                </span>
              </div>

              <span className="achievement-status">🏆</span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AchievementCenter
