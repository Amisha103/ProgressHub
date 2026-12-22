package com.progresshub.task;

import com.progresshub.common.exception.ResourceNotFoundException;
import com.progresshub.habit.Habit;
import com.progresshub.habit.HabitRepository;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class DailyTaskService {

    private final DailyTaskRepository dailyTaskRepository;
    private final HabitRepository habitRepository;
    private final UserRepository userRepository;

    public DailyTaskService(
            DailyTaskRepository dailyTaskRepository,
            HabitRepository habitRepository,
            UserRepository userRepository) {
        this.dailyTaskRepository = dailyTaskRepository;
        this.habitRepository = habitRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public List<DailyTask> getOrCreateTodayTasks(String userEmail) {
        User user = findUser(userEmail);
        LocalDate today = LocalDate.now(getUserZone(user));

        List<Habit> activeHabits =
                habitRepository.findByUserIdAndArchivedAtIsNull(user.getId());

        for (Habit habit : activeHabits) {
            if (!isHabitScheduledOn(habit, today)) {
                continue;
            }

            dailyTaskRepository.findByHabitIdAndScheduledDate(
                    habit.getId(), today
            ).orElseGet(() -> {
                DailyTask task = new DailyTask();
                task.setUser(user);
                task.setHabit(habit);
                task.setSourceType(ScheduledTaskSourceType.HABIT);
                task.setTitle(habit.getTitle());
                task.setScheduledDate(today);
                task.setOriginalDate(today);
                task.setStartTime(habit.getStartTime());
                task.setDurationMinutes(habit.getDurationMinutes());
                task.setStatus(DailyTaskStatus.PENDING);

                return dailyTaskRepository.save(task);
            });
        }

        return dailyTaskRepository
                .findByUserIdAndScheduledDateOrderByIdAsc(user.getId(), today)
                .stream()
                .filter(task ->
                        task.getSourceType() == ScheduledTaskSourceType.HABIT
                                && task.getHabit() != null
                                && isHabitScheduledOn(task.getHabit(), today))
                .toList();
    }

    /**
     * A habit is due only on the weekdays selected by its owner.
     * Empty or null recurrence_days means it does not repeat.
     */
    boolean isHabitScheduledOn(Habit habit, LocalDate date) {
        if (date.isBefore(habit.getStartDate())
                || (habit.getEndDate() != null && date.isAfter(habit.getEndDate()))) {
            return false;
        }
        Short[] recurrenceDays = habit.getRecurrenceDays();

        if (recurrenceDays == null || recurrenceDays.length == 0) {
            return false;
        }

        short today = (short) date.getDayOfWeek().getValue();

        return Arrays.stream(recurrenceDays)
                .anyMatch(day -> day != null && day == today);
    }

    @Transactional
    public DailyTask updateStatus(
            String userEmail,
            UUID taskId,
            DailyTaskStatus newStatus) {

        if (newStatus == null) {
            throw new IllegalArgumentException("Status cannot be null");
        }

        User user = findUser(userEmail);

        DailyTask task = dailyTaskRepository
                .findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Scheduled task not found"));

        task.setStatus(newStatus);

        if (newStatus == DailyTaskStatus.COMPLETED) {
            task.setCompletedAt(OffsetDateTime.now());
        } else {
            task.setCompletedAt(null);
        }

        return dailyTaskRepository.save(task);
    }

    @Transactional(readOnly = true)
    public List<DailyTask> getTaskHistory(
            String userEmail,
            LocalDate date) {

        User user = findUser(userEmail);

        return dailyTaskRepository
                .findByUserIdAndScheduledDateOrderByIdAsc(user.getId(), date);
    }

    @Transactional(readOnly = true)
    public List<DailyTask> getTaskHistoryRange(
            String userEmail,
            LocalDate startDate,
            LocalDate endDate) {

        User user = findUser(userEmail);

        return dailyTaskRepository
                .findByUserIdAndScheduledDateBetween(
                        user.getId(), startDate, endDate);
    }

    private User findUser(String userEmail) {
        return userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private ZoneId getUserZone(User user) {
        if (user.getTimezone() == null || user.getTimezone().isBlank()) {
            return ZoneId.of("UTC");
        }

        try {
            return ZoneId.of(user.getTimezone());
        } catch (Exception exception) {
            return ZoneId.of("UTC");
        }
    }
}