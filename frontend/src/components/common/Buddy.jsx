import { useEffect, useState } from 'react'
import api from '../../services/api'

const KEY = 'progresshub-xp'
const TIPS = [
  'One small task is enough to start!',
  'You are doing better than you think.',
  'Drag your hardest task to the top.',
  'A short break counts too. Then back to it!',
]
const COLORS = ['#7c3aed', '#db2777', '#f59e0b', '#16a34a', '#0ea5e9']

function Buddy() {
  const [xp, setXp] = useState(() => Number(localStorage.getItem(KEY)) || 0)
  const [message, setMessage] = useState('')
  const [party, setParty] = useState(0)

  useEffect(() => {
    const addXp = (amount) =>
      setXp((current) => {
        const next = Math.max(0, current + amount)
        localStorage.setItem(KEY, next)
        return next
      })

    // Watch successful requests, so no page needs to change
    const watcher = api.interceptors.response.use((response) => {
      const { method, url = '', data } = response.config
      const done = response.data?.status === 'COMPLETED' || String(data).includes('COMPLETED')

      if (method === 'patch' && url.includes('status')) {
        if (done) {
          addXp(10)
          setMessage('Awesome! +10 XP')
          setParty((value) => value + 1)
        } else {
          addXp(-10)
        }
      }
      if (method === 'post' && url.includes('roadmaps/generate')) {
        addXp(25)
        setMessage('New roadmap ready! +25 XP')
        setParty((value) => value + 1)
      }
      return response
    })

    return () => api.interceptors.response.eject(watcher)
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3500)
    return () => clearTimeout(timer)
  }, [message, party])

  return (
    <>
      {party > 0 && message && Array.from({ length: 30 }, (_, i) => (
        <span
          key={`${party}-${i}`}
          className="confetti"
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 7) * 0.06}s`,
          }}
        />
      ))}

      <div className="buddy">
        {message && <div className="buddy-bubble" role="status">{message}</div>}

        <button
          type="button"
          key={party}
          className={`buddy-face ${party && message ? 'happy' : ''}`}
          onClick={() => setMessage(TIPS[Math.floor(Math.random() * TIPS.length)])}
          aria-label="Get a tip from your buddy"
        >
          <svg viewBox="0 0 72 72" aria-hidden="true">
            <path d="M36 16C34 6 42 3 50 5c-1 8-7 12-14 11Z" fill="#22c55e" />
            <ellipse cx="36" cy="44" rx="28" ry="25" fill="#a78bfa" />
            <g className="buddy-eyes" fill="#2a1f45">
              <circle cx="27" cy="40" r="4" />
              <circle cx="45" cy="40" r="4" />
            </g>
            <path d="M28 51q8 8 16 0" fill="none" stroke="#2a1f45" strokeWidth="3" strokeLinecap="round" />
            <circle cx="19" cy="49" r="4" fill="#f9a8d4" />
            <circle cx="53" cy="49" r="4" fill="#f9a8d4" />
          </svg>
        </button>

        <div className="buddy-xp">
          Level {Math.floor(xp / 100) + 1} · {xp % 100}/100 XP
          <progress value={xp % 100} max="100" />
        </div>
      </div>
    </>
  )
}

export default Buddy
