import { useEffect, useState } from 'react'
import './analytics-trail.css'

// Points along the trail, from base camp to the summit
const PATH = [[30, 190], [110, 160], [170, 168], [250, 112], [315, 122], [400, 34]]
// Each headline says how far along you are
const HEADLINES = ['Just getting started', 'A quarter done', 'Halfway there', 'Almost finished', 'Everything done!']

function pointAt(percent) {
  const position = (percent / 100) * (PATH.length - 1)
  const i = Math.min(Math.floor(position), PATH.length - 2)
  const t = position - i
  const [x1, y1] = PATH[i]
  const [x2, y2] = PATH[i + 1]
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]
}

// A short tune made in the browser, so no audio file is needed
function playTune() {
  const audio = new AudioContext()
  ;[523, 659, 784, 1047].forEach((frequency, i) => {
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const start = audio.currentTime + i * 0.13
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.12, start)
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.3)
    tone.connect(volume).connect(audio.destination)
    tone.start(start)
    tone.stop(start + 0.3)
  })
  setTimeout(() => audio.close(), 1200)
}

function SummitClimb({ done = 0, total = 0 }) {
  const percent = total ? Math.min(100, Math.round((done / total) * 100)) : 0
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setShown(percent), 250)
    return () => clearTimeout(timer)
  }, [percent, shown === 0])

  const [x, y] = pointAt(shown)
  const headline = HEADLINES[Math.floor(percent / 25)]
  const nextFlag = Math.floor(percent / 25) * 25 + 25
  const toFlag = Math.ceil((nextFlag / 100) * total) - done
  return (
    <section className="summit">
      {[1, 2, 3].map((n) => <span key={n} className={`cloud cloud-${n}`} aria-hidden="true" />)}
      <div className="summit-text">
        <h2>{headline}</h2>
        <p className="summit-number">{percent}%</p>
        {total === 0 ? (
          <p>No tasks in this period yet. Add one to start climbing.</p>
        ) : (
          <p>
            You finished <strong>{done} of {total}</strong> tasks.
            {percent < 100 && ` Finish ${toFlag} more to raise the ${nextFlag}% flag.`}
          </p>
        )}
        <p className="summit-hint">The mountain is your task list. Each flag is another quarter done.</p>
        <button type="button" onClick={() => { setShown(0); playTune() }}>
          Replay my climb
        </button>
      </div>

      <svg viewBox="0 0 440 210" role="img" aria-label={`${percent}% of the way to the summit`}>
        <circle className="summit-sun" cx="80" cy="45" r="22" />
        <path className="summit-back" d="M0 210 130 80 240 210Z" />
        <path className="summit-front" d="M0 210 250 100 315 118 400 24 440 80V210Z" />
        <polyline className="summit-trail" points={PATH.join(' ')} />
        {[25, 50, 75, 100].map((mark) => {
          const [fx, fy] = pointAt(mark)
          return (
            <g key={mark} className={percent >= mark ? 'flag reached' : 'flag'}>
              <path d={`M${fx} ${fy}v-22l15 6-15 6`} />
            </g>
          )
        })}
        <g className="climber" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <circle r="11" />
          <circle cx="-3.5" cy="-2" r="1.8" fill="#10312a" />
          <circle cx="3.5" cy="-2" r="1.8" fill="#10312a" />
          <path d="M-4 3q4 4 8 0" fill="none" stroke="#10312a" strokeWidth="1.6" />
        </g>
      </svg>
    </section>
  )
}

export default SummitClimb