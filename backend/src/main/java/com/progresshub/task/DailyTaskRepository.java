package com.progresshub.task;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DailyTaskRepository extends JpaRepository<DailyTask, UUID> {

    List<DailyTask> findByUserIdAndScheduledDate(
            UUID userId,
            LocalDate scheduledDate
    );

    Optional<DailyTask> findByIdAndUserId(
            UUID id,
            UUID userId
    );

    Optional<DailyTask> findByHabitIdAndScheduledDate(
            UUID habitId,
            LocalDate scheduledDate
    );

    List<DailyTask> findByHabitIdAndScheduledDateLessThanEqualOrderByScheduledDateDesc(
            UUID habitId,
            LocalDate scheduledDate
    );

    List<DailyTask> findByUserIdAndScheduledDateBetween(
            UUID userId,
            LocalDate startDate,
            LocalDate endDate
    );

    List<DailyTask> findByUserIdAndScheduledDateOrderByIdAsc(
            UUID userId,
            LocalDate scheduledDate
    );

    List<DailyTask> findByRoadmapId(
            UUID roadmapId
    );

    List<DailyTask> findByRoadmapIdAndUserId(
            UUID roadmapId,
            UUID userId
    );

    List<DailyTask> findByRoadmapIdAndScheduledDateOrderByScheduledDateAsc(
            UUID roadmapId,
            LocalDate scheduledDate
    );

    boolean existsByRoadmapId(
            UUID roadmapId
    );

    List<DailyTask> findByUserIdAndSourceTypeAndScheduledDateBetween(
            UUID userId,
            ScheduledTaskSourceType sourceType,
            LocalDate startDate,
            LocalDate endDate
    );
}