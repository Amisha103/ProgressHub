
package com.progresshub.roadmap;

import java.util.List;
import java.util.UUID;

public record ReorderRoadmapStepsRequest(
        Short weekNumber,
        List<UUID> stepIds
) {
}
