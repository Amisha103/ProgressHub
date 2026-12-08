package com.progresshub.task;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public class DailyTaskResponse {

    private UUID id;
    private UUID habitId;
    private String habitName;
    private String title;
    private ScheduledTaskSourceType sourceType;
    private LocalDate scheduledDate;
    private DailyTaskStatus status;
    private OffsetDateTime completedAt;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public DailyTaskResponse(
            UUID id,
            UUID habitId,
            String habitName,
            String title,
            ScheduledTaskSourceType sourceType,
            LocalDate scheduledDate,
            DailyTaskStatus status,
            OffsetDateTime completedAt,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt) {
        this.id = id;
        this.habitId = habitId;
        this.habitName = habitName;
        this.title = title;
        this.sourceType = sourceType;
        this.scheduledDate = scheduledDate;
        this.status = status;
        this.completedAt = completedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static DailyTaskResponse from(DailyTask task) {
        UUID habitId = task.getHabit() != null
                ? task.getHabit().getId()
                : null;

        String habitName = task.getHabit() != null
                ? task.getHabit().getTitle()
                : null;

        return new DailyTaskResponse(
                task.getId(),
                habitId,
                habitName,
                task.getTitle(),
                task.getSourceType(),
                task.getScheduledDate(),
                task.getStatus(),
                task.getCompletedAt(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }

    public UUID getId() {
        return id;
    }

    public UUID getHabitId() {
        return habitId;
    }

    public String getHabitName() {
        return habitName;
    }

    public String getTitle() {
        return title;
    }

    public ScheduledTaskSourceType getSourceType() {
        return sourceType;
    }

    public LocalDate getScheduledDate() {
        return scheduledDate;
    }

    public DailyTaskStatus getStatus() {
        return status;
    }

    public OffsetDateTime getCompletedAt() {
        return completedAt;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }
}