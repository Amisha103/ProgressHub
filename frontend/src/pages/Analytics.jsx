import PodiumReveal from '../components/analytics/PodiumReveal'
import SummitClimb from '../components/analytics/SummitClimb'
import { useEffect, useState } from 'react'
import analyticsService from '../services/analyticsService'
import dailyTaskService from '../services/dailyTaskService'
import achievementService from '../services/achievementService'
import achievementRules from '../utils/achievementRules'
import { useTheme } from '../context/ThemeContext'

const PALETTE = {
  purple: 'var(--accent)',
  purpleDark: 'var(--accent)',
  red: '#E47777',
  redDark: '#F87171',
}

const quotes = [
  'Small progress is still progress. Keep showing up for yourself.',
  'You do not have to be perfect. You just have to keep going.',
  'A little progress each day adds up to big results.',
  'Your future self will thank you for the effort you make today.',
  'Consistency beats perfection. One step at a time.',
]

const Icon = ({ name, size = 20 }) => {
  const icons = {
    trophy: <><path d="M8 21h8M12 17v4M7 4h10v7a5 5 0 0 1-10 0V4Z" /><path d="M7 6H4v3a4 4 0 0 0 4 4M17 6h3v3a4 4 0 0 1-4 4" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
    sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
    flame: <path d="M8 14c0-3 3-5 4-10 4 4 7 8 7 12a7 7 0 1 1-14 0c0-2 1-4 3-6 0 2 0 3 0 4Z" />,
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseDate = (value) => new Date(`${value}T00:00:00`)

const addDays = (date, amount) => {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

const getDateRange = (start, end) => {
  const dates = []
  let current = parseDate(start)
  const last = parseDate(end)

  while (current <= last) {
    dates.push(new Date(current))
    current = addDays(current, 1)
  }

  return dates
}

const fetchTaskHistory = async (start, end) => {
  const tasks = []
  let current = parseDate(start)
  const last = parseDate(end)

  while (current <= last) {
    const batchEnd = new Date(
      Math.min(addDays(current, 6).getTime(), last.getTime())
    )

    const batch = await dailyTaskService.getTaskHistoryRange(
      formatDate(current),
      formatDate(batchEnd)
    )

    tasks.push(...batch)
    current = addDays(batchEnd, 1)
  }

  return tasks
}

// Counts animate from zero to the actual value.
function AnimatedNumber({ value = 0, suffix = '', duration = 1200 }) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const target = Number(value) || 0
    const steps = 30
    const increment = target / steps
    let current = 0

    setDisplayValue(0)

    const interval = setInterval(() => {
      current += 1
      setDisplayValue(
        current >= steps
          ? target
          : Math.round(increment * current)
      )

      if (current >= steps) clearInterval(interval)
    }, duration / steps)

    return () => clearInterval(interval)
  }, [value, duration])

  return <>{displayValue}{suffix}</>
}

// Animated donut chart.
function DonutChart({
  items,
  total,
  centerValue,
  centerLabel,
  size = 170,
  animated = false,
  trackColor = 'var(--border-color)',
}) {
  const radius = 62
  const circumference = 2 * Math.PI * radius
  const safeTotal = Number(total) || 0
  let offset = 0

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 160 160" className="h-full w-full">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth="15"
        />

        {items.map((item, index) => {
          const value = Math.max(0, Number(item.value) || 0)
          const length = safeTotal > 0
            ? circumference * value / safeTotal
            : 0

          const currentOffset = offset
          offset += length

          if (!length) return null

          return (
            <circle
              key={index}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth="15"
              strokeDasharray={circumference}
              strokeDashoffset={
                animated
                  ? circumference - length
                  : circumference
              }
              style={{
                transform: `rotate(${-90 + currentOffset / circumference * 360}deg)`,
                transformOrigin: '80px 80px',
                transition: `stroke-dashoffset 1.5s cubic-bezier(0.22, 1, 0.36, 1) ${index * 250}ms`,
              }}
              strokeLinecap="butt"
            />
          )
        })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[26px] font-bold text-[var(--text-primary)]">
          {centerValue}
        </span>
        <span className="mt-0.5 text-xs text-[var(--text-secondary)]">
          {centerLabel}
        </span>
      </div>
    </div>
  )
}

function Legend({ items }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-[var(--text-secondary)]">{item.label}</span>
          </div>
          <strong className="text-sm text-[var(--text-primary)]">{item.value}</strong>
        </div>
      ))}
    </div>
  )
}

function Analytics() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [period, setPeriod] = useState('Weekly')
  const [analyticsByPeriod, setAnalyticsByPeriod] = useState(null)
  const [historyByPeriod, setHistoryByPeriod] = useState({})
  const [achievementData, setAchievementData] = useState(null)

  const [summaryLoading, setSummaryLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    let cancelled = false

    const loadSummary = async () => {
      setSummaryLoading(true)
      setAnimated(false)
      setError('')

      try {
        const [weekly, monthly, achievements] = await Promise.all([
          analyticsService.getWeeklyAnalytics(),
          analyticsService.getMonthlyAnalytics(),
          achievementService.getAchievementData(),
        ])

        if (cancelled) return

        setAnalyticsByPeriod({ Weekly: weekly, Monthly: monthly })
        setHistoryByPeriod({})
        setAchievementData(achievements)
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            'Unable to load your analytics. Please try again.'
          )
        }
      } finally {
        if (!cancelled) setSummaryLoading(false)
      }
    }

    loadSummary()

    return () => {
      cancelled = true
    }
  }, [refreshKey])

  useEffect(() => {
    if (!analyticsByPeriod || historyByPeriod[period]) return

    let cancelled = false

    const loadMissingHistory = async () => {
      setError('')

      try {
        const selected = analyticsByPeriod[period]
        const start = period === 'Weekly' ? selected.weekStart : selected.monthStart
        const end = period === 'Weekly' ? selected.weekEnd : selected.monthEnd

        const taskHistory = await fetchTaskHistory(start, end)

        if (cancelled) return

        setHistoryByPeriod((previous) => ({
          ...previous,
          [period]: taskHistory,
        }))
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            'Unable to load your analytics. Please try again.'
          )
        }
      }
    }

    loadMissingHistory()

    return () => {
      cancelled = true
    }
  }, [period, analyticsByPeriod, historyByPeriod])

  const analytics = analyticsByPeriod?.[period] || null
  const history = historyByPeriod[period] || []
  const loading = !error && (summaryLoading || Boolean(analyticsByPeriod && !historyByPeriod[period]))

  // Start chart animations after the analytics data has loaded.
  useEffect(() => {
    if (loading || !analytics || !achievementData) return

    const animationTimer = setTimeout(() => {
      setAnimated(true)
    }, 150)

    return () => clearTimeout(animationTimer)
  }, [loading, analytics, achievementData, period])

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[var(--accent-light)] border-t-[var(--accent)]" />
          <p className="mt-4 text-sm text-[var(--text-secondary)]">
            Gathering your progress...
          </p>
        </div>
      </div>
    )
  }

  if (error || !analytics || !achievementData) {
    return (
      <div className="rounded-2xl border border-[var(--border-color)] bg-white p-8 text-center shadow-sm">
        <p className="font-semibold text-[var(--text-primary)]">
          Analytics could not be loaded
        </p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">{error}</p>
        <button
          onClick={() => setRefreshKey((value) => value + 1)}
          className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent)]"
        >
          Try again
        </button>
      </div>
    )
  }

  const {
    totalTasks = 0,
    completedTasks = 0,
    pendingTasks = 0,
    skippedTasks = 0,
    completionRate = 0,
  } = analytics

  const startDate = period === 'Weekly'
    ? analytics.weekStart
    : analytics.monthStart

  const endDate = period === 'Weekly'
    ? analytics.weekEnd
    : analytics.monthEnd

  const completedByDate = {}

  history.forEach((task) => {
    if (String(task.status).toUpperCase() === 'COMPLETED') {
      const date = task.scheduledDate
      completedByDate[date] = (completedByDate[date] || 0) + 1
    }
  })

  const dates =
    startDate && endDate
      ? getDateRange(startDate, endDate)
      : []

  const firstDate = dates[0]

  const calendarOffset = firstDate
    ? (firstDate.getDay() + 6) % 7
    : 0

  const calendarCells = [
    ...Array.from({ length: calendarOffset }, () => null),
    ...dates,
  ]
  const today = formatDate(new Date())

  const getHeatColor = (count) => {
    if (isDark) {
      if (count >= 4) return 'var(--accent)'
      if (count === 3) return 'var(--accent)'
      if (count === 2) return 'var(--accent)'
      if (count === 1) return '#312e81'
      return 'var(--text-primary)'
    }

    if (count >= 4) return 'var(--accent)'
    if (count === 3) return 'var(--accent)'
    if (count === 2) return '#f6a96c'
    if (count === 1) return 'var(--accent-light)'
    return 'var(--border-color)'
  }

  const rankedHabits = [...(achievementData.habits || [])]
    .sort((a, b) => b.currentStreak - a.currentStreak)
    .slice(0, 3)

  const podiumHeights = [115, 150, 95]
  const podiumColors = isDark
    ? ['#312e81', 'var(--accent)', '#28256b']
    : ['var(--accent-light)', 'var(--accent)', 'var(--accent-light)']

  const roadmaps = achievementData.roadmaps || []

  const earnedBadges = achievementRules.filter(
    (badge) => badge.unlocked(achievementData)
  )

  const accentColor = isDark ? PALETTE.purpleDark : PALETTE.purple
  const missedColor = isDark ? PALETTE.redDark : PALETTE.red
  const trackColor = isDark ? 'var(--text-primary)' : 'var(--border-color)'

  const dailyItems = [
    { label: 'Completed', value: completedTasks, color: accentColor },
    { label: 'Missed', value: skippedTasks, color: missedColor },
    { label: 'Pending', value: pendingTasks, color: isDark ? '#475569' : 'var(--border-color)' },
  ]

  const dateLabel = period === 'Monthly'
    ? parseDate(startDate).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    : `${parseDate(startDate).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
      })} – ${parseDate(endDate).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
      })}`

  const completedActivity = Object.values(completedByDate)
    .reduce((sum, count) => sum + count, 0)

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 pb-8">

      <style>{`
        @keyframes analyticsFadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes analyticsPop {
          0% { opacity: 0; transform: translateY(10px) scale(.96); }
          70% { transform: translateY(-2px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        .analytics-card {
          animation: analyticsFadeUp .5s ease both;
        }

        @media (prefers-reduced-motion: reduce) {
          .analytics-card { animation: none; }
        }
      `}</style>

      <SummitClimb done={completedTasks} total={totalTasks} />

      {/* Period selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {dateLabel}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Track your progress and celebrate every step.
          </p>
        </div>

        <div className="flex rounded-xl border border-[var(--border-color)] bg-white p-1 shadow-sm">
          {['Weekly', 'Monthly'].map((item) => (
            <button
              key={item}
              onClick={() => {
                if (item !== period) {
                  setAnimated(false)
                  setPeriod(item)
                }
              }}
              aria-pressed={period === item}
              className={`rounded-lg px-5 py-2 text-sm font-semibold transition-all ${
                period === item
                  ? 'bg-[var(--accent)] text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--accent-light)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Activity section */}
      <section data-period={period} className="analytics-card activity-section overflow-hidden rounded-3xl border border-[var(--border-color)] bg-white p-5 shadow-[0_4px_20px_rgba(32,43,64,0.04)] sm:p-7">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Your activity
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Every completed task moves you forward.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[var(--accent-light)] px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
            <span className="text-sm font-bold text-[var(--accent)]">
              <AnimatedNumber value={completedActivity} /> completed
            </span>
          </div>
        </div>

        <div className="activity-grid grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">

          {/* Calendar */}
          <div className="cloud-box flex min-w-0 flex-col justify-between rounded-2xl bg-[var(--bg-tertiary)] p-5 sm:p-6">
            <div className="overflow-x-auto pb-2">
              <div className="mx-auto w-fit">
                <div className="mb-3 grid grid-cols-[repeat(7,40px)] gap-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                    <span
                      key={day}
                      className="text-center text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {day}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-[repeat(7,40px)] gap-2">
                  {calendarCells.map((date, index) => {
                    if (!date) {
                      return <div key={`empty-${index}`} className="h-10 w-10" />
                    }

                    const dateString = formatDate(date)
                    const count = completedByDate[dateString] || 0
                    const isFuture = dateString > today
                    const isToday = dateString === today

                    const cellBg = isFuture
                      ? (isDark ? '#1e293b' : '#FFFFFF')
                      : getHeatColor(count)

                    const cellColor = isFuture
                      ? (isDark ? 'var(--text-secondary)' : 'var(--text-secondary)')
                      : (count >= 3 || (isDark && count >= 1))
                        ? '#FFFFFF'
                        : (isDark ? '#cbd5e1' : 'var(--text-secondary)')

                    return (
                      <div
                        key={dateString}
                        title={`${dateString}: ${count} completed tasks`}
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold transition-all duration-300 ${
                          isToday
                            ? 'ring-2 ring-[var(--accent)] ring-offset-2'
                            : 'hover:scale-105'
                        }`}
                        style={{
                          backgroundColor: cellBg,
                          color: cellColor,
                          border: isFuture
                            ? `1px dashed ${isDark ? '#475569' : 'var(--border-color)'}`
                            : 'none',
                        }}
                      >
                        {date.getDate()}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: getHeatColor(level) }}
                />
              ))}
              <span>More</span>
            </div>
          </div>

          {/* Quote card */}
          <div className="cloud-box relative flex min-h-[200px] flex-col justify-center overflow-hidden rounded-2xl border border-[var(--accent-light)] bg-gradient-to-br from-[var(--accent-light)] via-[var(--accent-light)] to-[var(--accent-light)] p-7 sm:p-8">

            <div className="absolute -right-12 -top-14 h-48 w-48 rounded-full bg-white/40 dark:bg-white/5" />
            <div className="absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-[var(--accent-light)]/40" />

            <div className="relative mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[var(--accent)] shadow-sm">
              <Icon name="sparkles" size={25} />
            </div>

            <p className="relative max-w-md text-xl font-bold leading-relaxed tracking-tight text-[var(--accent)] sm:text-2xl">
              “You don't have to be perfect. You just have to keep showing up.”
            </p>

            <div className="relative mt-6 flex items-center gap-3">
              <span className="h-[2px] w-8 rounded-full bg-[#f6a96c]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                A little progress, every day
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Habit podium and Daily progress */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">

        {/* Habit podium */}
        <section className="analytics-card flex flex-col rounded-3xl border border-[var(--border-color)] bg-white p-5 shadow-[0_4px_20px_rgba(32,43,64,0.04)] sm:p-7">
          <div className="mb-2">
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Habit podium
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Your strongest habit streaks.
            </p>
          </div>
          <PodiumReveal habits={rankedHabits} />

          {rankedHabits.length === 0 ? (
            <div className="flex min-h-[260px] flex-1 items-center justify-center rounded-2xl bg-[var(--bg-tertiary)] px-5 text-center text-sm text-[var(--text-secondary)]">
              Your habit streaks will appear here as you build consistency.
            </div>
          ) : (
            <div className="flex min-h-[270px] flex-1 items-end justify-center gap-3 pt-5 sm:gap-6">

              {[
                { habit: rankedHabits[1], rank: 2, position: 0 },
                { habit: rankedHabits[0], rank: 1, position: 1 },
                { habit: rankedHabits[2], rank: 3, position: 2 },
              ]
                .filter((entry) => entry.habit)
                .map(({ habit, rank, position }) => (
                  <div
                    key={habit.id}
                    className="flex min-w-0 flex-1 flex-col items-center"
                  >
                    {rank === 1 ? (
                      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF6DF] text-[#E5A72E]">
                        <Icon name="trophy" size={21} />
                      </div>
                    ) : (
                      <div className="mb-2 h-9" />
                    )}

                    <p className="mb-3 w-full truncate px-1 text-center text-sm font-semibold text-[var(--text-primary)]">
                      {habit.name}
                    </p>

                    <div
                      className="flex w-full max-w-[135px] flex-col items-center justify-center rounded-t-2xl transition-all duration-1000"
                      style={{
                        height: animated ? `${podiumHeights[position]}px` : '0px',
                        backgroundColor: podiumColors[position],
                        color: position === 1 ? '#FFFFFF' : (isDark ? 'var(--accent-light)' : 'var(--accent)'),
                      }}
                    >
                      {animated && (
                        <>
                          <span className="text-3xl font-bold">
                            <AnimatedNumber value={habit.currentStreak} />
                          </span>
                          <span className="mt-1 text-xs font-medium">days</span>
                        </>
                      )}
                    </div>

                    <div className="mt-3 text-xs font-bold text-[var(--text-secondary)]">
                      {rank === 1 ? '1st place' : rank === 2 ? '2nd place' : '3rd place'}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* Daily progress */}
        <section className="analytics-card flex flex-col rounded-3xl border border-[var(--border-color)] bg-white p-5 shadow-[0_4px_20px_rgba(32,43,64,0.04)] sm:p-7">
          <div className="mb-2">
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Daily progress
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              A breakdown of your tasks.
            </p>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center gap-7 py-5 sm:flex-row sm:gap-8">
            <DonutChart
              items={dailyItems}
              total={totalTasks}
              centerValue={`${Math.round(completionRate)}%`}
              centerLabel="completed"
              size={190}
              animated={animated}
              trackColor={trackColor}
            />

            <div className="w-full max-w-[230px]">
              <Legend items={dailyItems} />

              <div className="mt-5 border-t border-[var(--border-color)] pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    Total tasks
                  </span>
                  <strong className="text-xl font-bold text-[var(--text-primary)]">
                    <AnimatedNumber value={totalTasks} />
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Roadmap progress */}
      <section className="analytics-card rounded-3xl border border-[var(--border-color)] bg-white p-5 shadow-[0_4px_20px_rgba(32,43,64,0.04)] sm:p-7">
        <div className="mb-6">
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Roadmap progress
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Keep moving towards your bigger goals.
          </p>
        </div>

        {roadmaps.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--bg-tertiary)] px-5 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-light)] text-[var(--accent)]">
              <Icon name="sparkles" size={27} />
            </div>
            <p className="mt-4 font-semibold text-[var(--text-primary)]">
              Your next chapter starts with one step.
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              {quotes[0]}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {roadmaps.map((roadmap) => {
              const completed = roadmap.completedSteps || 0
              const remaining = Math.max(
                0,
                (roadmap.totalSteps || 0) - completed
              )
              const total = roadmap.totalSteps || 0
              const rate = Number(roadmap.completionRate) || 0

              const roadmapItems = [
                { label: 'Completed', value: completed, color: accentColor },
                { label: 'Remaining', value: remaining, color: isDark ? '#475569' : 'var(--border-color)' },
              ]

              return (
                <article
                  key={roadmap.roadmapId}
                  className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-tertiary)] p-5 transition-all duration-300 hover:border-[var(--accent-light)] hover:shadow-sm sm:p-6"
                >
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {roadmap.title}
                  </h3>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:justify-start sm:gap-8">
                    <DonutChart
                      items={roadmapItems}
                      total={total}
                      centerValue={`${Math.round(rate)}%`}
                      centerLabel="completed"
                      size={145}
                      animated={animated}
                      trackColor={trackColor}
                    />

                    <div className="w-full max-w-[180px]">
                      <Legend items={roadmapItems} />
                      <p className="mt-4 text-xs font-medium text-[var(--text-secondary)]">
                        {completed} of {total} steps completed
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Achievements */}
      <section className="analytics-card rounded-3xl border border-[var(--border-color)] bg-white p-5 shadow-[0_4px_20px_rgba(32,43,64,0.04)] sm:p-7">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Your achievements
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Every milestone deserves to be celebrated.
            </p>
          </div>

          <span className="rounded-xl bg-[var(--accent-light)] px-4 py-2.5 text-sm font-bold text-[var(--accent)]">
            <AnimatedNumber value={earnedBadges.length} /> / {achievementRules.length} earned
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {achievementRules.map((badge, index) => {
            const unlocked = badge.unlocked(achievementData)

            return (
              <div
                key={badge.id}
                className="flex flex-col items-center rounded-2xl bg-[var(--bg-tertiary)] px-3 py-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-sm"
                style={{
                  animation: animated
                    ? `analyticsPop .45s ease ${index * 120}ms both`
                    : 'none',
                }}
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
                    unlocked
                      ? 'bg-[var(--accent-light)] text-[var(--accent)]'
                      : 'bg-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon name={unlocked ? 'trophy' : 'lock'} size={27} />
                </div>

                <h3 className="mt-4 text-sm font-bold text-[var(--text-primary)]">
                  {badge.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {unlocked ? 'Earned' : badge.requirement}
                </p>
              </div>
            )
          })}
        </div>
      </section>

    </div>
  )
}

export default Analytics