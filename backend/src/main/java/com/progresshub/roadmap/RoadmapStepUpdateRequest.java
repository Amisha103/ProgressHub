package com.progresshub.roadmap;

public record RoadmapStepUpdateRequest(
        Short weekNumber,
        Integer position,
        String title,
        String description,
        Integer estimatedMinutes
) {
}