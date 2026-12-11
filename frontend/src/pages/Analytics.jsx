
import { useState } from 'react'
import {
  TrendingUp,
  Target,
  CheckCircle2,
  Flame,
} from 'lucide-react'
import '../styles/analytics.css'

function Analytics() {
  const [period, setPeriod] = useState('week')

  const stats = [
    {
      title: 'Tasks Completed',
      value: '42',
      subtitle: 'Across all days',
      icon: CheckCircle2,
    },
    {
      title: 'Completion Rate',
      value: '78%',
      subtitle: 'Tasks completed',
      icon: Target,
    },
    {
      title: 'Current Streak',
      value: '5 days',
      subtitle: 'Keep it going!',
      icon: Flame,
    },
    {
      title: 'Weekly Progress',
      value: '+12%',
      subtitle: 'Compared to last week',
      icon: TrendingUp,
    },
  ]

  const weeklyData = [
    { day: 'Mon', value: 65 },
    { day: 'Tue', value: 80 },
    { day: 'Wed', value: 55 },
    { day: 'Thu', value: 90 },
    { day: 'Fri', value: 70 },
    { day: 'Sat', value: 85 },
    { day: 'Sun', value: 60 },
  ]

  const monthlyData = [
    { day: 'Week 1', value: 65 },
    { day: 'Week 2', value: 75 },
    { day: 'Week 3', value: 55 },
    { day: 'Week 4', value: 90 },
  ]

  const chartData = period === 'week' ? weeklyData : monthlyData

  return (
    <div className="analytics-page">
      <div className="analytics-page-header">
        <div>
          <h2>Your Analytics</h2>
          <p>Understand your progress and celebrate your consistency.</p>
        </div>
      </div>

      <div className="analytics-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div className="analytics-stat-card" key={stat.title}>
              <div className="analytics-stat-icon">
                <Icon size={21} />
              </div>

              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
              <span>{stat.subtitle}</span>
            </div>
          )
        })}
      </div>

      <section className="analytics-chart-card">
        <div className="analytics-chart-header">
          <div>
            <h3>Completion Overview</h3>
            <p>Track how consistently you complete your tasks.</p>
          </div>

          <div className="analytics-period-filter">
            <button
              className={period === 'week' ? 'active' : ''}
              onClick={() => setPeriod('week')}
            >
              Week
            </button>

            <button
              className={period === 'month' ? 'active' : ''}
              onClick={() => setPeriod('month')}
            >
              Month
            </button>
          </div>
        </div>

        <div className="analytics-bar-chart">
          {chartData.map((item) => (
            <div className="analytics-bar-item" key={item.day}>
              <div className="analytics-bar-wrapper">
                <div
                  className="analytics-bar"
                  style={{ height: `${item.value}%` }}
                  title={`${item.value}%`}
                />
              </div>

              <span>{item.day}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Analytics
