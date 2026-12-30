import { useEffect, useState } from 'react'

const THOUGHTS = [
  'Small steps today, big progress tomorrow.',
  'You do not have to be fast. Just keep going.',
  'Done is better than perfect.',
  'One focused hour beats a distracted day.',
  'Start before you feel ready.',
  'Consistency turns effort into skill.',
  'Every expert was once a beginner.',
  'Missed yesterday? Today is a fresh start.',
  'Hard topics get easier the second time.',
  'Your future self will thank you for today.',
  'Rest is part of the plan, not a break from it.',
  'Finish one thing before chasing the next.',
]

function DailyThought() {
  // A different starting thought each day
  const [index, setIndex] = useState(() => Math.floor(Date.now() / 86400000) % THOUGHTS.length)

  useEffect(() => {
    const timer = setTimeout(() => setIndex((i) => (i + 1) % THOUGHTS.length), 12000)
    return () => clearTimeout(timer)
  }, [index])

  return (
    <button
      type="button"
      className="daily-thought"
      onClick={() => setIndex((i) => (i + 1) % THOUGHTS.length)}
      title="Click for another thought"
    >
      <span key={index}>{THOUGHTS[index]}</span>
    </button>
  )
}

export default DailyThought
