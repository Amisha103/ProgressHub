package com.progresshub.habit;

import com.progresshub.category.Category;
import com.progresshub.category.CategoryRepository;
import com.progresshub.habit.dto.CreateHabitRequest;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional
public class HabitService {

    private final HabitRepository habitRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    public HabitService(
            HabitRepository habitRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository
    ) {
        this.habitRepository = habitRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    public Habit createHabit(UUID userId, CreateHabitRequest request) {
        User user = findUser(userId);

        Habit habit = new Habit();
        habit.setUser(user);
        habit.setCategory(findCategory(request.getCategoryId()));

        applyRequest(habit, request);

        return habitRepository.save(habit);
    }

    public Habit updateHabit(
            UUID userId,
            UUID habitId,
            CreateHabitRequest request
    ) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Habit not found"));

        habit.setCategory(findCategory(request.getCategoryId()));
        applyRequest(habit, request);

        return habitRepository.save(habit);
    }

    @Transactional(readOnly = true)
    public java.util.List<Habit> getHabits(UUID userId) {
        return habitRepository.findByUserIdAndArchivedAtIsNull(userId);
    }

    public Habit archiveHabit(UUID userId, UUID habitId) {
        Habit habit = habitRepository.findByIdAndUserId(habitId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Habit not found"));

        habit.setArchivedAt(OffsetDateTime.now());

        return habitRepository.save(habit);
    }
    private User findUser(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));
    }

    private Category findCategory(UUID categoryId) {
        if (categoryId == null) {
            return null;
        }

        return categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Category not found"));
    }

    private void applyRequest(Habit habit, CreateHabitRequest request) {
        habit.setTitle(request.getTitle());
        habit.setDescription(request.getDescription());
        habit.setIcon(request.getIcon());
        habit.setColor(request.getColor());

        habit.setStartDate(
                request.getStartDate() != null
                        ? request.getStartDate()
                        : LocalDate.now()
        );

        habit.setEndDate(request.getEndDate());
        habit.setStartTime(request.getStartTime());
        habit.setDurationMinutes(request.getDurationMinutes());

        Integer reminderMinutes = request.getReminderMinutesBefore();

        if (reminderMinutes == null) {
            habit.setReminderMinutesBefore(null);
        } else if (reminderMinutes < 0 || reminderMinutes > Short.MAX_VALUE) {
            throw new IllegalArgumentException(
                    "Reminder minutes must be between 0 and " + Short.MAX_VALUE
            );
        } else {
            habit.setReminderMinutesBefore(reminderMinutes.shortValue());
        }

        habit.setRecurrenceDays(toRecurrenceDays(request.getScheduledDays()));
    }

    private Short[] toRecurrenceDays(Set<DayOfWeek> scheduledDays) {
        if (scheduledDays == null || scheduledDays.isEmpty()) {
            return new Short[0];
        }

        return scheduledDays.stream()
                .map(day -> (short) day.getValue())
                .toArray(Short[]::new);
    }
}