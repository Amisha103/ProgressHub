
    import habitService from './habitService'
    import analyticsService from './analyticsService'

    const achievementService = {
    async getAchievementData() {
        const [habits, roadmaps, weeklyAnalytics] = await Promise.all([
        habitService.getHabits(),
        analyticsService.getRoadmapAnalytics(),
        analyticsService.getWeeklyAnalytics(),
        ])

        const activeHabits = habits.filter(
        (habit) => !habit.archivedAt
        )

        const streakResults = await Promise.allSettled(
        activeHabits.map((habit) =>
            habitService.getHabitStreak(habit.id)
        )
        )

        const habitAchievements = activeHabits.map((habit, index) => {
        const result = streakResults[index]

        const streakData =
            result.status === 'fulfilled' ? result.value : null

        return {
            id: habit.id,
            name: habit.title,
            category: habit.categoryName,
            currentStreak: streakData?.currentStreak ?? 0,
            longestStreak: streakData?.longestStreak ?? 0,
        }
        })

        return {
        habits: habitAchievements,
        roadmaps,
        totalCompletedRoadmaps: roadmaps.filter(
            (roadmap) => roadmap.completed
        ).length,
        totalCompletedTasks: weeklyAnalytics.completedTasks || 0,
        completionRate: weeklyAnalytics.completionRate || 0,
        }
    },
    }

    export default achievementService
