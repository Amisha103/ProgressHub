
package com.progresshub.steppie;

import com.progresshub.common.exception.ResourceNotFoundException;
import com.progresshub.roadmap.Roadmap;
import com.progresshub.roadmap.RoadmapRepository;
import com.progresshub.roadmap.RoadmapStep;
import com.progresshub.roadmap.RoadmapStepRepository;
import com.progresshub.task.DailyTaskStatus;
import com.progresshub.task.ScheduledTask;
import com.progresshub.task.ScheduledTaskRepository;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class SteppieScheduledTaskService {

    private static final ZoneId INDIA_ZONE = ZoneId.of("Asia/Kolkata");

    private final ScheduledTaskRepository scheduledTaskRepository;
    private final RoadmapRepository roadmapRepository;
    private final RoadmapStepRepository stepRepository;
    private final UserRepository userRepository;

    public SteppieScheduledTaskService(
            ScheduledTaskRepository scheduledTaskRepository,
            RoadmapRepository roadmapRepository,
            RoadmapStepRepository stepRepository,
            UserRepository userRepository
    ) {
        this.scheduledTaskRepository = scheduledTaskRepository;
        this.roadmapRepository = roadmapRepository;
        this.stepRepository = stepRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public List<ScheduledTask> scheduleRoadmap(String userEmail, UUID roadmapId,
                                               LocalDate startDate, java.util.Set<java.time.DayOfWeek> days) {
        User user = getUser(userEmail);
        getRoadmap(roadmapId, user.getId());

        List<RoadmapStep> steps =
                stepRepository.findAllByRoadmap_IdOrderByWeekNumberAscPositionAsc(
                        roadmapId
                );

        if (steps.isEmpty()) {
            throw new IllegalArgumentException(
                    "This roadmap has no steps to schedule."
            );
        }

        List<ScheduledTask> existingTasks =
                scheduledTaskRepository
                        .findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
                                roadmapId,
                                user.getId()
                        );

        if (!existingTasks.isEmpty()) {
            // Keep only the steps that have no task yet
            java.util.Set<UUID> scheduledStepIds = existingTasks.stream()
                    .map(ScheduledTask::getRoadmapStepId)
                    .collect(java.util.stream.Collectors.toSet());
            steps.removeIf(step -> scheduledStepIds.contains(step.getId()));

            if (steps.isEmpty()) {
                sortTasks(existingTasks);
                return existingTasks;
            }
        }

        LocalDate today = LocalDate.now(INDIA_ZONE);

        // By default, continue after the last scheduled step
        LocalDate lastDate = existingTasks.stream()
                .map(ScheduledTask::getScheduledDate)
                .max(LocalDate::compareTo)
                .filter(d -> d.isAfter(today))
                .orElse(today);
        LocalDate date = startDate != null ? startDate : lastDate.plusDays(1);

        if (date.isBefore(today)) {
            throw new IllegalArgumentException("Start date cannot be in the past.");
        }

        List<ScheduledTask> tasks = new ArrayList<>();

        for (int i = 0; i < steps.size(); i++) {
            RoadmapStep step = steps.get(i);

            // Skip the days the user does not study
            while (days != null && !days.isEmpty()
                    && !days.contains(date.getDayOfWeek())) {
                date = date.plusDays(1);
            }
            LocalDate scheduledDate = date;
            date = date.plusDays(1);


            ScheduledTask task = new ScheduledTask();
            task.setUserId(user.getId());
            task.setSourceType("ROADMAP_STEP");
            task.setRoadmapId(roadmapId);
            task.setRoadmapStepId(step.getId());
            task.setTitle(step.getTitle());
            task.setNotes(step.getDescription());
            task.setDurationMinutes(step.getEstimatedMinutes());
            task.setScheduledDate(scheduledDate);
            task.setOriginalDate(scheduledDate);
            task.setSortOrder(getNextSortOrder(user.getId(), scheduledDate));
            task.setStatus(DailyTaskStatus.PENDING);
            task.setAutoRollover(false);
            task.setRolloverCount((short) 0);

            tasks.add(task);
        }

        scheduledTaskRepository.saveAll(tasks);

        List<ScheduledTask> savedTasks =
                scheduledTaskRepository
                        .findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
                                roadmapId,
                                user.getId()
                        );

        sortTasks(savedTasks);
        return savedTasks;
    }

    @Transactional(readOnly = true)
    public List<ScheduledTask> getTasksForDate(
            String userEmail,
            LocalDate date
    ) {
        User user = getUser(userEmail);

        return scheduledTaskRepository
                .findAllByUserIdAndScheduledDateOrderBySortOrderAscIdAsc(
                        user.getId(),
                        date
                );
    }

    @Transactional(readOnly = true)
    public List<ScheduledTask> getTasksForRoadmap(
            String userEmail,
            UUID roadmapId
    ) {
        User user = getUser(userEmail);
        getRoadmap(roadmapId, user.getId());

        List<ScheduledTask> tasks =
                scheduledTaskRepository
                        .findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
                                roadmapId,
                                user.getId()
                        );

        sortTasks(tasks);
        return tasks;
    }

    @Transactional
    public ScheduledTask updateStatus(
            String userEmail,
            UUID taskId,
            DailyTaskStatus newStatus
    ) {
        if (newStatus == null) {
            throw new IllegalArgumentException("Status cannot be null");
        }

        User user = getUser(userEmail);
        ScheduledTask task = getTask(taskId, user.getId());

        task.setStatus(newStatus);
        task.setCompletedAt(
                newStatus == DailyTaskStatus.COMPLETED
                        ? OffsetDateTime.now()
                        : null
        );

        if (newStatus == DailyTaskStatus.CANCELLED) {
            task.setCancelledAt(OffsetDateTime.now());
        } else {
            task.setCancelledAt(null);
        }

        return scheduledTaskRepository.save(task);
    }

    @Transactional
    public ScheduledTask rescheduleTask(
            String userEmail,
            UUID taskId,
            LocalDate newDate
    ) {
        if (newDate == null) {
            throw new IllegalArgumentException(
                    "Scheduled date cannot be null"
            );
        }

        User user = getUser(userEmail);
        ScheduledTask task = getTask(taskId, user.getId());

        if (!newDate.equals(task.getScheduledDate())) {
            task.setScheduledDate(newDate);
            task.setSortOrder(getNextSortOrder(user.getId(), newDate));
        }

        return scheduledTaskRepository.save(task);
    }

    @Transactional
    public ScheduledTask createCustomTask(
            String userEmail,
            UUID roadmapId,
            CreateCustomSteppieTaskRequest request
    ) {
        validateCustomTask(request);

        User user = getUser(userEmail);

        if (roadmapId != null) {
            getRoadmap(roadmapId, user.getId());
        }

        LocalDate taskDate = request.scheduledDate() != null
                ? request.scheduledDate()
                : LocalDate.now(INDIA_ZONE);

        ScheduledTask task = new ScheduledTask();
        task.setUserId(user.getId());
        task.setSourceType("CUSTOM");
        task.setRoadmapId(roadmapId);
        task.setTitle(request.title().trim());

        task.setNotes(
                request.description() == null ||
                        request.description().isBlank()
                        ? null
                        : request.description().trim()
        );

        task.setDurationMinutes(request.estimatedMinutes());
        task.setScheduledDate(taskDate);
        task.setOriginalDate(taskDate);

        task.setSortOrder(
                getNextSortOrder(user.getId(), taskDate)
        );

        task.setStatus(DailyTaskStatus.PENDING);
        task.setAutoRollover(false);
        task.setRolloverCount((short) 0);

        return scheduledTaskRepository.save(task);
    }

    @Transactional
    public void deleteScheduledTask(String userEmail, UUID taskId) {
        User user = getUser(userEmail);
        ScheduledTask task = getTask(taskId, user.getId());

        scheduledTaskRepository.delete(task);
    }

    @Transactional
    public ScheduledTask updateCustomTask(
            String userEmail,
            UUID taskId,
            UpdateCustomSteppieTaskRequest request
    ) {
        validateCustomTask(request);

        User user = getUser(userEmail);
        ScheduledTask task = getTask(taskId, user.getId());

        if (!"CUSTOM".equals(task.getSourceType())) {
            throw new IllegalArgumentException(
                    "Only custom scheduled tasks can be edited here"
            );
        }

        if (!request.scheduledDate().equals(task.getScheduledDate())) {
            task.setScheduledDate(request.scheduledDate());
            task.setSortOrder(
                    getNextSortOrder(user.getId(), request.scheduledDate())
            );
        }

        task.setTitle(request.title().trim());

        task.setNotes(
                request.description() == null ||
                        request.description().isBlank()
                        ? null
                        : request.description().trim()
        );

        task.setDurationMinutes(request.estimatedMinutes());

        return scheduledTaskRepository.save(task);
    }

    @Transactional
    public List<ScheduledTask> reorderTasks(
            String userEmail,
            LocalDate scheduledDate,
            List<UUID> taskIds
    ) {
        if (scheduledDate == null || taskIds == null || taskIds.isEmpty()) {
            throw new IllegalArgumentException(
                    "Scheduled date and task order are required"
            );
        }

        if (new HashSet<>(taskIds).size() != taskIds.size()) {
            throw new IllegalArgumentException(
                    "Duplicate task IDs are not allowed"
            );
        }

        User user = getUser(userEmail);

        List<ScheduledTask> existingTasks =
                scheduledTaskRepository
                        .findAllByUserIdAndScheduledDateOrderBySortOrderAscIdAsc(
                                user.getId(),
                                scheduledDate
                        );

        if (existingTasks.size() != taskIds.size()) {
            throw new IllegalArgumentException(
                    "Please include every task scheduled for this date"
            );
        }

        Set<UUID> existingIds = new HashSet<>();
        for (ScheduledTask task : existingTasks) {
            existingIds.add(task.getId());
        }

        if (!existingIds.equals(new HashSet<>(taskIds))) {
            throw new IllegalArgumentException(
                    "One or more tasks are invalid or belong to another date"
            );
        }

        List<ScheduledTask> reorderedTasks = new ArrayList<>();

        for (int i = 0; i < taskIds.size(); i++) {
            ScheduledTask task = getTask(taskIds.get(i), user.getId());
            task.setSortOrder(i);
            reorderedTasks.add(task);
        }

        scheduledTaskRepository.saveAll(reorderedTasks);

        return scheduledTaskRepository
                .findAllByUserIdAndScheduledDateOrderBySortOrderAscIdAsc(
                        user.getId(),
                        scheduledDate
                );
    }

    private Integer getNextSortOrder(UUID userId, LocalDate date) {
        return scheduledTaskRepository
                .findFirstByUserIdAndScheduledDateOrderBySortOrderDesc(
                        userId,
                        date
                )
                .map(task -> task.getSortOrder() + 1)
                .orElse(0);
    }

    private void sortTasks(List<ScheduledTask> tasks) {
        tasks.sort(
                Comparator.comparing(ScheduledTask::getScheduledDate)
                        .thenComparing(
                                task -> task.getSortOrder() == null
                                        ? 0
                                        : task.getSortOrder()
                        )
                        .thenComparing(ScheduledTask::getId)
        );
    }

    private void validateCustomTask(CreateCustomSteppieTaskRequest request) {
        if (request == null
                || request.title() == null
                || request.title().isBlank()
                || request.title().length() > 300
                || (request.description() != null
                && request.description().length() > 2000)
                || (request.estimatedMinutes() != null
                && request.estimatedMinutes() < 1)
                || request.scheduledDate() == null) {

            throw new IllegalArgumentException(
                    "Invalid custom task details"
            );
        }
    }

    private void validateCustomTask(UpdateCustomSteppieTaskRequest request) {
        if (request == null
                || request.title() == null
                || request.title().isBlank()
                || request.title().length() > 300
                || (request.description() != null
                && request.description().length() > 2000)
                || (request.estimatedMinutes() != null
                && request.estimatedMinutes() < 1)
                || request.scheduledDate() == null) {

            throw new IllegalArgumentException(
                    "Invalid custom task details"
            );
        }
    }

    private User getUser(String userEmail) {
        return userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    private Roadmap getRoadmap(UUID roadmapId, UUID userId) {
        return roadmapRepository.findByIdAndUserId(roadmapId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Roadmap not found"));
    }

    private ScheduledTask getTask(UUID taskId, UUID userId) {
        return scheduledTaskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Scheduled task not found"
                        ));
    }

    @Transactional(readOnly = true)
    public List<ScheduledTask> getUpcomingTasks(String userEmail) {
        User user = getUser(userEmail);

        LocalDate today = LocalDate.now(INDIA_ZONE);

        List<ScheduledTask> tasks =
                scheduledTaskRepository
                        .findAllByUserIdAndScheduledDateGreaterThanEqualOrderByScheduledDateAscSortOrderAscIdAsc(
                                user.getId(),
                                today
                        );

        tasks.removeIf(task ->
                task.getStatus() == DailyTaskStatus.COMPLETED ||
                        task.getStatus() == DailyTaskStatus.CANCELLED
        );

        return tasks;
    }

    @Transactional
    public ScheduledTask updateRoadmapTask(
            String userEmail,
            UUID taskId,
            UpdateCustomSteppieTaskRequest request
    ) {
        validateCustomTask(request);

        User user = getUser(userEmail);
        ScheduledTask task = getTask(taskId, user.getId());

        if (!"ROADMAP_STEP".equals(task.getSourceType())) {
            throw new IllegalArgumentException(
                    "Only roadmap tasks can be edited here"
            );
        }

        if (!request.scheduledDate().equals(task.getScheduledDate())) {
            task.setScheduledDate(request.scheduledDate());
            task.setSortOrder(
                    getNextSortOrder(user.getId(), request.scheduledDate())
            );
        }

        task.setTitle(request.title().trim());

        task.setNotes(
                request.description() == null ||
                        request.description().isBlank()
                        ? null
                        : request.description().trim()
        );

        task.setDurationMinutes(request.estimatedMinutes());

        return scheduledTaskRepository.save(task);
    }
    @Transactional(readOnly = true)
    public List<ScheduledTask> getOverdueTasks(String userEmail) {
        User user = getUser(userEmail);
        LocalDate today = LocalDate.now(INDIA_ZONE);

        List<ScheduledTask> tasks = scheduledTaskRepository
                .findAllByUserIdAndScheduledDateBeforeOrderByScheduledDateAsc(
                        user.getId(), today);

        tasks.removeIf(task ->
                task.getStatus() == DailyTaskStatus.COMPLETED
                        || task.getStatus() == DailyTaskStatus.CANCELLED
                        // habits keep the 7-day limit
                        || (task.getHabitId() != null
                        && task.getScheduledDate().isBefore(today.minusDays(7))));

        return tasks;
    }
}
