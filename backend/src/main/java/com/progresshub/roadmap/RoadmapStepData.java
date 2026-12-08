package com.progresshub.roadmap;

public record RoadmapStepData(
        Short weekNumber,
        Integer position,
        String title,
        String description,
        Integer estimatedMinutes
) {
}