package com.progresshub.roadmap;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoadmapStepRepository extends JpaRepository<RoadmapStep, UUID> {

    List<RoadmapStep> findAllByRoadmap_IdOrderByWeekNumberAscPositionAsc(UUID roadmapId);

    Optional<RoadmapStep> findByIdAndRoadmap_Id(UUID stepId, UUID roadmapId);

    List<RoadmapStep> findAllByRoadmap_IdAndWeekNumberOrderByPositionAsc(
            UUID roadmapId,
            Short weekNumber
    );

    void deleteAllByRoadmap_Id(UUID roadmapId);
}