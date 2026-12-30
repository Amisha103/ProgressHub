import { useEffect, useState } from 'react'
import './analytics-trail.css'
function PodiumReveal({ habits }) {
  const [stage, setStage] = useState('hidden') // hidden, analyzing, winner, done
  const winner = habits[0]

  useEffect(() => {
    const next = { analyzing: ['winner', 2600], winner: ['done', 2600] }[stage]
    if (!next) return
    const timer = setTimeout(() => setStage(next[0]), next[1])
    return () => clearTimeout(timer)
  }, [stage])

  if (!winner || stage === 'done') return null

  return (
    <div className="reveal" aria-live="polite">
      {stage === 'hidden' && (
        <button type="button" onClick={() => setStage('analyzing')}>Find my top habit</button>
      )}
      {stage === 'analyzing' && (
        <>
          <div className="radar" />
          <p>Analyzing your streaks…</p>
          <div className="scan-names">
            {habits.slice(0, 4).map((habit, i) => (
              <span key={habit.id} style={{ animationDelay: `${i * 0.25}s` }}>{habit.name}</span>
            ))}
          </div>
        </>
      )}
      {stage === 'winner' && (
        <div className="boom">
          <span className="boom-cup">🏆</span>
          <strong>{winner.name}</strong>
          <p>
            {winner.currentStreak > 0
              ? `Your first place! ${winner.currentStreak}-day streak.`
              : 'In first place. Complete it today to start a streak.'}
          </p>
        </div>
      )}
    </div>
  )
}

export default PodiumReveal
