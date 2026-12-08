package com.progresshub.roadmap;

public record RoadmapStepCreateRequest(
        Short weekNumber,
        String title,
        String description,
        Integer estimatedMinutes
) {
}