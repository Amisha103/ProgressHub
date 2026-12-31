package com.progresshub.task;

import com.progresshub.habit.Habit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DailyTaskScheduleTests {

    private final DailyTaskService service = new DailyTaskService(null, null, null);
    private Habit habit;

    @BeforeEach
    void setUp() {
        habit = new Habit();
        habit.setStartDate(LocalDate.of(2026, 10, 1));
        habit.setRecurrenceDays(new Short[]{1, 2, 3, 4, 5});   // Monday to Friday
    }

    @Test
    void runsOnWeekdays() {
        assertTrue(service.isHabitScheduledOn(habit, LocalDate.of(2026, 10, 12)));
    }

    @Test
    void skipsWeekends() {
        assertFalse(service.isHabitScheduledOn(habit, LocalDate.of(2026, 10, 17)));
    }

    @Test
    void skipsDatesBeforeStart() {
        assertFalse(service.isHabitScheduledOn(habit, LocalDate.of(2026, 9, 30)));
    }
}