
const achievementRules = [
  {
    id: 'consistency-starter',
    title: 'Consistency Starter',
    description: 'Maintain a 3-day habit streak.',
    icon: '🔥',
    requirement: '3-day streak',
    unlocked: (data) =>
      data.habits.some((habit) => habit.longestStreak >= 3),
  },
  {
    id: 'consistency-champion',
    title: 'Consistency Champion',
    description: 'Maintain a 7-day habit streak.',
    icon: '⚡',
    requirement: '7-day streak',
    unlocked: (data) =>
      data.habits.some((habit) => habit.longestStreak >= 7),
  },
  {
    id: 'diamond-discipline',
    title: 'Diamond Discipline',
    description: 'Maintain a 30-day habit streak.',
    icon: '💎',
    requirement: '30-day streak',
    unlocked: (data) =>
      data.habits.some((habit) => habit.longestStreak >= 30),
  },
  {
    id: 'roadmap-graduate',
    title: 'Roadmap Graduate',
    description: 'Complete an entire roadmap.',
    icon: '🎓',
    requirement: 'Complete one roadmap',
    unlocked: (data) =>
      data.totalCompletedRoadmaps >= 1,
  },
  {
    id: 'task-master',
    title: 'Task Master',
    description: 'Complete 50 tasks in one week.',
    icon: '🌟',
    requirement: '50 completed tasks this week',
    unlocked: (data) =>
      data.totalCompletedTasks >= 50,
  },
]

export default achievementRules
