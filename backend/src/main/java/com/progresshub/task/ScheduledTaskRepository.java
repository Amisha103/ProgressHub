package com.progresshub.task;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ScheduledTaskRepository extends JpaRepository<ScheduledTask, UUID> {

    List<ScheduledTask> findAllByUserIdAndScheduledDateOrderByIdAsc(
            UUID userId,
            LocalDate scheduledDate
    );

    List<ScheduledTask> findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
            UUID roadmapId,
            UUID userId
    );

    Optional<ScheduledTask> findByIdAndUserId(UUID taskId, UUID userId);

    boolean existsByRoadmapStepId(UUID roadmapStepId);

    List<ScheduledTask> findByHabitIdAndScheduledDateLessThanEqualOrderByScheduledDateDesc(
            UUID habitId,
            LocalDate scheduledDate
    );
}