import { useEffect, useState } from 'react'

// The percentage is an estimate: it slows near 95% until the data arrives
function Loader({ label = 'Loading' }) {
  const [percent, setPercent] = useState(5)

  useEffect(() => {
    const timer = setInterval(
      () => setPercent((value) => value + Math.max(0, Math.ceil((95 - value) / 12))),
      250
    )
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="loader" role="status">
      <div className="loader-ring" style={{ '--done': `${percent}%` }}>
        <span>{percent}%</span>
      </div>
      <p>{label}…</p>
    </div>
  )
}

export default Loader
