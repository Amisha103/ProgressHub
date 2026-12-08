package com.progresshub.roadmap;

import java.util.UUID;

public record RoadmapStepResponse(
        UUID id,
        Short weekNumber,
        Integer position,
        String title,
        String description,
        Integer estimatedMinutes
) {
    public static RoadmapStepResponse from(RoadmapStep step) {
        return new RoadmapStepResponse(
                step.getId(),
                step.getWeekNumber(),
                step.getPosition(),
                step.getTitle(),
                step.getDescription(),
                step.getEstimatedMinutes()
        );
    }
}