const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']

// Local date as YYYY-MM-DD
export const dateString = (offset = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toLocaleDateString('en-CA')
}

function ScheduleOptions({ value, onChange }) {
  const toggle = (day) => {
    const days = value.days.includes(day)
      ? value.days.filter((item) => item !== day)
      : [...value.days, day]
    if (days.length) onChange({ ...value, days })
  }

  return (
    <details className="schedule-more">
      <summary>Change start date and days</summary>
    <div className="schedule-options">
      <label>
        Start date{' '}
        <input
          type="date"
          min={dateString()}
          value={value.startDate}
          onChange={(event) => onChange({ ...value, startDate: event.target.value })}
        />
      </label>
      <div className="schedule-days">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            aria-pressed={value.days.includes(day)}
            onClick={() => toggle(day)}
          >
            {day[0] + day.slice(1, 3).toLowerCase()}
          </button>
        ))}
      </div>
    </div>
    </details>
  )
}

export const defaultSchedule = () => ({ startDate: dateString(1), days: [...DAYS] })

export default ScheduleOptions
