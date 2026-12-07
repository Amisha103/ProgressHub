package com.progresshub.steppie;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record SteppieScheduledTaskResponse(
        Long id,
        Long roadmapId,
        String roadmapGoal,
        Long stepId,
        Integer weekNumber,
        Integer stepOrder,
        String title,
        String description,
        Integer estimatedMinutes,
        LocalDate scheduledDate,
        String status,
        OffsetDateTime completedAt
) {

    public static SteppieScheduledTaskResponse from(
            SteppieScheduledTask task) {

        SteppieStep step = task.getStep();

        String title = step != null ? step.getTitle() : task.getTitle();
        String description = step != null
                ? step.getDescription()
                : task.getDescription();
        Integer estimatedMinutes = step != null
                ? step.getEstimatedMinutes()
                : task.getEstimatedMinutes();

        return new SteppieScheduledTaskResponse(
                task.getId(),
                task.getRoadmap().getId(),
                task.getRoadmap().getGoal(),
                step != null ? step.getId() : null,
                step != null ? step.getWeekNumber() : null,
                step != null ? step.getStepOrder() : null,
                title,
                description,
                estimatedMinutes,
                task.getScheduledDate(),
                task.getStatus().name(),
                task.getCompletedAt()
        );
    }
}