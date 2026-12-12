
import '../styles/schedule.css'

function Schedule() {
  return (
    <div className="schedule-page">
      <div className="schedule-header">
        <div>
          <span className="schedule-eyebrow">STAY ON TRACK</span>
          <h2>My Schedule</h2>
          <p>Organize your roadmap tasks and make progress every day.</p>
        </div>
      </div>

      <section className="schedule-welcome-card">
        <div className="schedule-welcome-icon">📅</div>
        <h3>Your daily plan starts here.</h3>
        <p>
          Tasks you add from Steppie will appear here.
          You will be able to organize, edit, complete,
          and reschedule them.
        </p>
      </section>
    </div>
  )
}

export default Schedule
