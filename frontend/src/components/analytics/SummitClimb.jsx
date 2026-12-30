import { useEffect, useState } from 'react'
import './analytics-trail.css'

const PATH = [[20, 205], [95, 188], [150, 192], [215, 150], [265, 155], [330, 100], [385, 46]]
const HEADLINES = ['Just getting started', 'Over a quarter done', 'Past halfway', 'Almost finished', 'Summit reached!']

function pointAt(percent) {
  const position = (percent / 100) * (PATH.length - 1)
  const i = Math.min(Math.floor(position), PATH.length - 2)
  const t = position - i
  return [0, 1].map((k) => PATH[i][k] + (PATH[i + 1][k] - PATH[i][k]) * t)
}

function SummitClimb({ done = 0, total = 0 }) {
  const percent = total ? Math.min(100, Math.round((done / total) * 100)) : 0
  const [shown, setShown] = useState(0)
  const [replay, setReplay] = useState(0)
  const [photo, setPhoto] = useState(false)

  // Use a real photo if frontend/public/mountain.jpg exists
  useEffect(() => {
    const image = new Image()
    image.onload = () => setPhoto(true)
    image.src = '/mountain.jpg'
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setShown(percent), 300)
    return () => clearTimeout(timer)
  }, [percent, replay])

  const [x, y] = pointAt(shown)

  return (
    <section className="summit">
      <div className="summit-text">
        <h2>{HEADLINES[Math.floor(percent / 25)]}</h2>
        <p className="summit-number">{percent}%</p>
        <p>{total ? `${done} of ${total} tasks done. Each flag is a quarter of the way.` : 'Add a task to start climbing.'}</p>
        <button type="button" onClick={() => { setShown(0); setReplay((n) => n + 1) }}>
          Replay climb
        </button>
      </div>

      <svg viewBox="0 0 440 230" preserveAspectRatio="xMidYMid slice" role="img"
        aria-label={`Hiker ${percent}% of the way up the mountain`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5b8fc7" /><stop offset=".65" stopColor="#f3c9a0" /><stop offset="1" stopColor="#ffe6bd" />
          </linearGradient>
          <linearGradient id="rock" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8d8a93" /><stop offset=".5" stopColor="#5a5866" /><stop offset="1" stopColor="#2f3142" />
          </linearGradient>
        </defs>
        {photo ? (
          <image href="/mountain.jpg" width="440" height="230" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <rect width="440" height="230" fill="url(#sky)" />
            <path d="M0 160 55 108 82 124 130 70 165 112 215 92 270 150V230H0Z" fill="#8e9bb8" opacity=".75" />
            <path d="M110 230 205 140 232 148 290 92 318 100 385 34 408 62 424 58 440 82V230Z" fill="url(#rock)" />
            <path d="M385 34 408 62 424 58 440 82 418 76 408 92 396 68 380 84 374 66 352 68Z" fill="#f6f8fc" />
            <path d="M0 215 60 188 118 204 180 176 260 198 340 182 440 205V230H0Z" fill="#2c4a3b" />
          </>
        )}
        <polyline className="summit-trail" points={PATH.join(' ')} />
        {[25, 50, 75, 100].map((mark) => {
          const [fx, fy] = pointAt(mark)
          return <path key={mark} className={percent >= mark ? 'flag reached' : 'flag'} d={`M${fx} ${fy}v-22l15 5-15 6`} />
        })}
        <g className="climber" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <g className="hiker">
            <circle cx="3" cy="-31" r="4.5" />
            <path d="M-7-27q-5 2-4 11l6 3 3-13Z" fill="#c2410c" />
            <path d="M0-26 6-25 4-11-3-12Z" />
            <path d="M-1-13-7-4-8 1-4 1-3-3 3-10 6-4 6 1 10 1 9-6 4-13Z" />
            <path d="M5-22 11-15M11-17 15 1" fill="none" stroke="#111" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </section>
  )
}

export default SummitClimb
