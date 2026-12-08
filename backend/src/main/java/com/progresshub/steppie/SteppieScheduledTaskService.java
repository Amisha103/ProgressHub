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
import java.util.List;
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
    public List<ScheduledTask> scheduleRoadmap(String userEmail, UUID roadmapId) {
        User user = getUser(userEmail);
        Roadmap roadmap = getRoadmap(roadmapId, user.getId());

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
            return existingTasks;
        }

        LocalDate firstDate = LocalDate.now(INDIA_ZONE).plusDays(1);
        List<ScheduledTask> tasks = new ArrayList<>();

        for (int i = 0; i < steps.size(); i++) {
            RoadmapStep step = steps.get(i);
            LocalDate scheduledDate = firstDate.plusDays(i);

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
            task.setStatus(DailyTaskStatus.PENDING);
            task.setAutoRollover(false);
            task.setRolloverCount((short) 0);

            tasks.add(task);
        }

        scheduledTaskRepository.saveAll(tasks);

        return scheduledTaskRepository
                .findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
                        roadmapId,
                        user.getId()
                );
    }

    @Transactional(readOnly = true)
    public List<ScheduledTask> getTasksForDate(
            String userEmail,
            LocalDate date
    ) {
        User user = getUser(userEmail);

        return scheduledTaskRepository
                .findAllByUserIdAndScheduledDateOrderByIdAsc(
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

        return scheduledTaskRepository
                .findAllByRoadmapIdAndUserIdOrderByScheduledDateAsc(
                        roadmapId,
                        user.getId()
                );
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

        task.setScheduledDate(newDate);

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

        ScheduledTask task = new ScheduledTask();
        task.setUserId(user.getId());
        task.setSourceType("CUSTOM");
        task.setRoadmapId(roadmapId);
        task.setTitle(request.title().trim());
        task.setNotes(request.description().trim());
        task.setDurationMinutes(request.estimatedMinutes());
        task.setScheduledDate(request.scheduledDate());
        task.setOriginalDate(request.scheduledDate());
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

        task.setTitle(request.title().trim());
        task.setNotes(request.description().trim());
        task.setDurationMinutes(request.estimatedMinutes());
        task.setScheduledDate(request.scheduledDate());

        return scheduledTaskRepository.save(task);
    }

    private void validateCustomTask(CreateCustomSteppieTaskRequest request) {
        if (request == null
                || request.title() == null
                || request.title().isBlank()
                || request.title().length() > 300
                || request.description() == null
                || request.description().isBlank()
                || request.description().length() > 2000
                || (request.estimatedMinutes() != null
                && request.estimatedMinutes() < 1)
                || request.scheduledDate() == null) {
            throw new IllegalArgumentException("Invalid custom task details");
        }
    }

    private void validateCustomTask(UpdateCustomSteppieTaskRequest request) {
        if (request == null
                || request.title() == null
                || request.title().isBlank()
                || request.title().length() > 300
                || request.description() == null
                || request.description().isBlank()
                || request.description().length() > 2000
                || (request.estimatedMinutes() != null
                && request.estimatedMinutes() < 1)
                || request.scheduledDate() == null) {
            throw new IllegalArgumentException("Invalid custom task details");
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
}