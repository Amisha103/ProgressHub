package com.progresshub.habit;

import com.progresshub.common.exception.ResourceNotFoundException;
import com.progresshub.task.DailyTaskStatus;
import com.progresshub.task.ScheduledTask;
import com.progresshub.task.ScheduledTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class HabitStreakService {

    private final HabitRepository habitRepository;
    private final ScheduledTaskRepository scheduledTaskRepository;

    public HabitStreakService(
            HabitRepository habitRepository,
            ScheduledTaskRepository scheduledTaskRepository) {
        this.habitRepository = habitRepository;
        this.scheduledTaskRepository = scheduledTaskRepository;
    }

    @Transactional(readOnly = true)
    public HabitStreakResponse getStreak(UUID userId, UUID habitId) {
        Habit habit = habitRepository
                .findByIdAndUserId(habitId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Habit not found"));

        ZoneId zone = ZoneId.of("UTC");
        LocalDate today = LocalDate.now(zone);

        var tasks = scheduledTaskRepository
                .findByHabitIdAndScheduledDateLessThanEqualOrderByScheduledDateDesc(
                        habitId, today);

        Map<LocalDate, ScheduledTask> tasksByDate = tasks.stream()
                .collect(Collectors.toMap(
                        ScheduledTask::getScheduledDate,
                        Function.identity(),
                        (first, duplicate) -> first
                ));

        var recurrenceDays = habit.getRecurrenceDays();

        // Empty recurrence_days means the habit is not scheduled to repeat.
        if (recurrenceDays == null || recurrenceDays.length == 0) {
            return new HabitStreakResponse(
                    habit.getId(), habit.getTitle(), 0, 0);
        }

        var scheduledDays = Arrays.stream(recurrenceDays)
                .map(DayOfWeek::of)
                .collect(Collectors.toSet());

        int currentStreak = calculateCurrentStreak(
                tasksByDate, scheduledDays, today);

        int longestStreak = calculateLongestStreak(
                tasksByDate, scheduledDays);

        return new HabitStreakResponse(
                habit.getId(),
                habit.getTitle(),
                currentStreak,
                longestStreak
        );
    }

    private int calculateCurrentStreak(
            Map<LocalDate, ScheduledTask> tasksByDate,
            java.util.Set<DayOfWeek> scheduledDays,
            LocalDate today) {

        ScheduledTask todayTask = tasksByDate.get(today);

        if (todayTask != null
                && todayTask.getStatus() == DailyTaskStatus.SKIPPED) {
            return 0;
        }

        LocalDate date = today;

        // If today's scheduled task isn't completed yet, begin with yesterday.
        if (todayTask == null
                || todayTask.getStatus() != DailyTaskStatus.COMPLETED) {
            date = today.minusDays(1);
        }

        int streak = 0;

        while (true) {
            if (!scheduledDays.contains(date.getDayOfWeek())) {
                date = date.minusDays(1);
                continue;
            }

            ScheduledTask task = tasksByDate.get(date);

            if (task == null
                    || task.getStatus() != DailyTaskStatus.COMPLETED) {
                break;
            }

            streak++;
            date = date.minusDays(1);
        }

        return streak;
    }

    private int calculateLongestStreak(
            Map<LocalDate, ScheduledTask> tasksByDate,
            java.util.Set<DayOfWeek> scheduledDays) {

        if (tasksByDate.isEmpty()) {
            return 0;
        }

        LocalDate firstDate = tasksByDate.keySet().stream()
                .min(LocalDate::compareTo)
                .orElseThrow();

        LocalDate lastDate = tasksByDate.keySet().stream()
                .max(LocalDate::compareTo)
                .orElseThrow();

        int longest = 0;
        int current = 0;

        for (LocalDate date = firstDate;
             !date.isAfter(lastDate);
             date = date.plusDays(1)) {

            // Unscheduled weekdays do not break a streak.
            if (!scheduledDays.contains(date.getDayOfWeek())) {
                continue;
            }

            ScheduledTask task = tasksByDate.get(date);

            if (task != null
                    && task.getStatus() == DailyTaskStatus.COMPLETED) {
                current++;
                longest = Math.max(longest, current);
            } else {
                current = 0;
            }
        }

        return longest;
    }
}