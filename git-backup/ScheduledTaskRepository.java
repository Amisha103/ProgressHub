package com.progresshub.task;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ScheduledTaskRepository
        extends JpaRepository<ScheduledTask, Long> {

    List<ScheduledTask> findByUserIdAndScheduledDate(
            Long userId,
            LocalDate scheduledDate
    );

    Optional<ScheduledTask> findByIdAndUserId(
            Long id,
            Long userId
    );

    List<ScheduledTask> findByUserIdAndScheduledDateBetweenOrderByScheduledDateAsc(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );
}