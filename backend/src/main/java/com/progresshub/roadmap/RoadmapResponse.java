package com.progresshub.roadmap;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record RoadmapResponse(
        UUID id,
        String title,
        String goal,
        Instant createdAt,
        List<RoadmapStepResponse> steps
) {
}