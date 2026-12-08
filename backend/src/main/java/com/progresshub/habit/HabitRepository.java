package com.progresshub.habit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HabitRepository extends JpaRepository<Habit, UUID> {

    List<Habit> findByUserIdAndArchivedAtIsNull(UUID userId);

    Optional<Habit> findByIdAndUserId(UUID id, UUID userId);

    List<Habit> findAllByUserId(UUID userId);
}