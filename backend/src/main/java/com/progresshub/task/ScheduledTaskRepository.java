
package com.progresshub.task;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ScheduledTaskRepository extends JpaRepository<ScheduledTask, UUID> {

    // Existing method - preserved for compatibility
    List<ScheduledTask> findAllByUserIdAndScheduledDateOrderByIdAsc(
            UUID userId,
            LocalDate scheduledDate
    );

    // Retrieve tasks in their saved order for a particular date
    List<ScheduledTask> findAllByUserIdAndScheduledDateOrderBySortOrderAscIdAsc(
            UUID userId,
            LocalDate scheduledDate
    );

    // Retrieve all tasks for a user in date and saved order
    List<ScheduledTask> findAllByUserIdOrderByScheduledDateAscSortOrderAscIdAsc(
            UUID userId
    );

    // Existing roadmap method - preserved
    List<ScheduledTask> findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
            UUID roadmapId,
            UUID userId
    );

    Optional<ScheduledTask> findByIdAndUserId(UUID taskId, UUID userId);

    boolean existsByRoadmapStepId(UUID roadmapStepId);

    // Find a scheduled task linked to a particular roadmap step
    Optional<ScheduledTask> findByRoadmapStepIdAndUserId(
            UUID roadmapStepId,
            UUID userId
    );

    // Existing habit method - preserved
    List<ScheduledTask> findByHabitIdAndScheduledDateLessThanEqualOrderByScheduledDateDesc(
            UUID habitId,
            LocalDate scheduledDate
    );

    // Find the highest order number for a user's date
    Optional<ScheduledTask> findFirstByUserIdAndScheduledDateOrderBySortOrderDesc(
            UUID userId,
            LocalDate scheduledDate
    );
    // Retrieve all upcoming tasks for a user, ordered by date and saved order
    List<ScheduledTask> findAllByUserIdAndScheduledDateGreaterThanEqualOrderByScheduledDateAscSortOrderAscIdAsc(
            UUID userId,
            LocalDate scheduledDate
    );
    List<ScheduledTask> findAllByUserIdAndScheduledDateBeforeOrderByScheduledDateAsc(
            UUID userId, LocalDate date);
}
