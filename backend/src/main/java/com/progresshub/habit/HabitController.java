package com.progresshub.habit;

import com.progresshub.habit.dto.CreateHabitRequest;
import com.progresshub.user.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.EnumSet;
@RestController
@RequestMapping("/api/habits")
public class HabitController {

    private final HabitService habitService;
    private final HabitStreakService habitStreakService;
    private final UserRepository userRepository;

    public HabitController(
            HabitService habitService,
            HabitStreakService habitStreakService,
            UserRepository userRepository
    ) {
        this.habitService = habitService;
        this.habitStreakService = habitStreakService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<HabitResponse> getHabits(Authentication authentication) {
        UUID userId = getAuthenticatedUserId(authentication);

        List<Habit> habits = habitService.getHabits(userId);

        return habits.stream()
                .map(this::toHabitResponse)
                .toList();
    }

    @PutMapping("/{id}")
    public HabitResponse updateHabit(
            Authentication authentication,
            @PathVariable UUID id,
            @Valid @RequestBody CreateHabitRequest request
    ) {
        UUID userId = getAuthenticatedUserId(authentication);

        Habit habit = habitService.updateHabit(userId, id, request);

        return toHabitResponse(habit);
    }

    @PostMapping
    public HabitResponse createHabit(
            Authentication authentication,
            @Valid @RequestBody CreateHabitRequest request
    ) {
        UUID userId = getAuthenticatedUserId(authentication);

        Habit habit = habitService.createHabit(userId, request);

        return toHabitResponse(habit);
    }

    @PatchMapping("/{id}/archive")
    public HabitResponse archiveHabit(
            Authentication authentication,
            @PathVariable UUID id
    ) {
        UUID userId = getAuthenticatedUserId(authentication);

        Habit habit = habitService.archiveHabit(userId, id);

        return toHabitResponse(habit);
    }

    @GetMapping("/{id}/streak")
    public HabitStreakResponse getHabitStreak(
            Authentication authentication,
            @PathVariable("id") UUID habitId
    ) {
        UUID userId = getAuthenticatedUserId(authentication);

        return habitStreakService.getStreak(userId, habitId);
    }

    private UUID getAuthenticatedUserId(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ))
                .getId();
    }

    private HabitResponse toHabitResponse(Habit habit) {
        UUID categoryId = habit.getCategory() != null
                ? habit.getCategory().getId()
                : null;

        String categoryName = habit.getCategory() != null
                ? habit.getCategory().getName()
                : null;

        Integer reminderMinutes = habit.getReminderMinutesBefore() != null
                ? habit.getReminderMinutesBefore().intValue()
                : null;

        return new HabitResponse(
                habit.getId(),
                categoryId,
                categoryName,
                habit.getTitle(),
                habit.getDescription(),
                habit.getIcon(),
                habit.getColor(),
                habit.getRecurrenceDays(),
                habit.getStartDate(),
                habit.getEndDate(),
                habit.getStartTime(),
                habit.getDurationMinutes(),
                reminderMinutes,
                habit.getArchivedAt(),
                habit.getCreatedAt(),
                habit.getUpdatedAt()
        );
    }
    private Short[] toRecurrenceDays(Set<DayOfWeek> scheduledDays) {

        Set<DayOfWeek> days = scheduledDays == null || scheduledDays.isEmpty()
                ? EnumSet.allOf(DayOfWeek.class)
                : scheduledDays;

        return days.stream()
                .sorted()
                .map(day -> (short) day.getValue())
                .toArray(Short[]::new);
    }
}