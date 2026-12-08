package com.progresshub.habit;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.UUID;

public class HabitResponse {

    private UUID id;
    private UUID categoryId;
    private String categoryName;
    private String title;
    private String description;
    private String icon;
    private String color;
    private Short[] recurrenceDays;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalTime startTime;
    private Integer durationMinutes;
    private Integer reminderMinutesBefore;
    private OffsetDateTime archivedAt;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public HabitResponse(
            UUID id,
            UUID categoryId,
            String categoryName,
            String title,
            String description,
            String icon,
            String color,
            Short[] recurrenceDays,
            LocalDate startDate,
            LocalDate endDate,
            LocalTime startTime,
            Integer durationMinutes,
            Integer reminderMinutesBefore,
            OffsetDateTime archivedAt,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt
    ) {
        this.id = id;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.title = title;
        this.description = description;
        this.icon = icon;
        this.color = color;
        this.recurrenceDays = recurrenceDays == null
                ? null
                : recurrenceDays.clone();
        this.startDate = startDate;
        this.endDate = endDate;
        this.startTime = startTime;
        this.durationMinutes = durationMinutes;
        this.reminderMinutesBefore = reminderMinutesBefore;
        this.archivedAt = archivedAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public UUID getId() {
        return id;
    }

    public UUID getCategoryId() {
        return categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getIcon() {
        return icon;
    }

    public String getColor() {
        return color;
    }

    public Short[] getRecurrenceDays() {
        return recurrenceDays == null
                ? null
                : recurrenceDays.clone();
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public Integer getReminderMinutesBefore() {
        return reminderMinutesBefore;
    }

    public OffsetDateTime getArchivedAt() {
        return archivedAt;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }
}