
package com.progresshub.analytics;

import com.progresshub.roadmap.Roadmap;
import com.progresshub.roadmap.RoadmapRepository;
import com.progresshub.roadmap.RoadmapStep;
import com.progresshub.roadmap.RoadmapStepRepository;
import com.progresshub.task.DailyTaskStatus;
import com.progresshub.task.ScheduledTask;
import com.progresshub.task.ScheduledTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class RoadmapAnalyticsService {

    private final RoadmapRepository roadmapRepository;
    private final RoadmapStepRepository roadmapStepRepository;
    private final ScheduledTaskRepository scheduledTaskRepository;

    public RoadmapAnalyticsService(
            RoadmapRepository roadmapRepository,
            RoadmapStepRepository roadmapStepRepository,
            ScheduledTaskRepository scheduledTaskRepository
    ) {
        this.roadmapRepository = roadmapRepository;
        this.roadmapStepRepository = roadmapStepRepository;
        this.scheduledTaskRepository = scheduledTaskRepository;
    }

    public List<RoadmapAnalyticsResponse> getRoadmapAnalytics(UUID userId) {

        List<Roadmap> roadmaps =
                roadmapRepository.findAllByUserIdOrderByCreatedAtDesc(userId);

        return roadmaps.stream()
                .map(roadmap -> calculateRoadmapAnalytics(roadmap, userId))
                .toList();
    }

    private RoadmapAnalyticsResponse calculateRoadmapAnalytics(
            Roadmap roadmap,
            UUID userId
    ) {

        List<RoadmapStep> steps =
                roadmapStepRepository
                        .findAllByRoadmap_IdOrderByWeekNumberAscPositionAsc(
                                roadmap.getId()
                        );

        int totalSteps = steps.size();

        List<ScheduledTask> scheduledTasks =
                scheduledTaskRepository
                        .findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
                                roadmap.getId(),
                                userId
                        );

        Set<UUID> actualStepIds = steps.stream()
                .map(RoadmapStep::getId)
                .collect(Collectors.toSet());

        Set<UUID> completedStepIds = scheduledTasks.stream()
                .filter(task -> task.getStatus() == DailyTaskStatus.COMPLETED)
                .map(ScheduledTask::getRoadmapStepId)
                .filter(stepId -> stepId != null && actualStepIds.contains(stepId))
                .collect(Collectors.toSet());

        int completedSteps = completedStepIds.size();
        int remainingSteps = totalSteps - completedSteps;

        double completionRate = totalSteps == 0
                ? 0.0
                : Math.round((completedSteps * 10000.0) / totalSteps) / 100.0;

        boolean completed = totalSteps > 0 && completedSteps == totalSteps;

        return new RoadmapAnalyticsResponse(
                roadmap.getId(),
                roadmap.getTitle(),
                roadmap.getGoal(),
                totalSteps,
                completedSteps,
                remainingSteps,
                completionRate,
                completed
        );
    }
}
