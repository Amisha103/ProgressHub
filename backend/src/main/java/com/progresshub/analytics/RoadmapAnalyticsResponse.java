package com.progresshub.analytics;

import java.util.UUID;

public record RoadmapAnalyticsResponse(
        UUID roadmapId,
        String title,
        String goal,
        int totalSteps,
        int completedSteps,
        int remainingSteps,
        double completionRate,
        boolean completed
) {
}