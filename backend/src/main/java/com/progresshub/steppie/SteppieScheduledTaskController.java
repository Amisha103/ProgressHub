
package com.progresshub.steppie;

import com.progresshub.task.DailyTaskStatus;
import com.progresshub.task.ScheduledTask;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/steppie/scheduled-tasks")
public class SteppieScheduledTaskController {

    private final SteppieScheduledTaskService scheduledTaskService;

    public SteppieScheduledTaskController(
            SteppieScheduledTaskService scheduledTaskService
    ) {
        this.scheduledTaskService = scheduledTaskService;
    }

    @PostMapping("/roadmaps/{roadmapId}")
    public ResponseEntity<List<ScheduledTask>> scheduleRoadmap(
            @PathVariable UUID roadmapId,
            @RequestParam(required = false)
            @org.springframework.format.annotation.DateTimeFormat(
                    iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE)
            java.time.LocalDate startDate,
            @RequestParam(required = false) java.util.Set<java.time.DayOfWeek> days,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.scheduleRoadmap(
                        authentication.getName(), roadmapId, startDate, days));
    }
    @GetMapping("/date")
    public ResponseEntity<List<ScheduledTask>> getTasksForDate(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.getTasksForDate(
                        authentication.getName(), date
                )
        );
    }

    @GetMapping("/roadmaps/{roadmapId}")
    public ResponseEntity<List<ScheduledTask>> getTasksForRoadmap(
            @PathVariable UUID roadmapId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.getTasksForRoadmap(
                        authentication.getName(), roadmapId
                )
        );
    }

    @PatchMapping("/{taskId}/status")
    public ResponseEntity<ScheduledTask> updateStatus(
            @PathVariable UUID taskId,
            @RequestBody UpdateScheduledTaskStatusRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.updateStatus(
                        authentication.getName(),
                        taskId,
                        request.status()
                )
        );
    }

    @PatchMapping("/{taskId}/reschedule")
    public ResponseEntity<ScheduledTask> rescheduleTask(
            @PathVariable UUID taskId,
            @RequestBody RescheduleScheduledTaskRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.rescheduleTask(
                        authentication.getName(),
                        taskId,
                        request.scheduledDate()
                )
        );
    }

    @PostMapping("/custom")
    public ResponseEntity<ScheduledTask> createCustomTask(
            @RequestParam(required = false) UUID roadmapId,
            @RequestBody CreateCustomSteppieTaskRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.createCustomTask(
                        authentication.getName(), roadmapId, request
                )
        );
    }

    @PutMapping("/custom/{taskId}")
    public ResponseEntity<ScheduledTask> updateCustomTask(
            @PathVariable UUID taskId,
            @RequestBody UpdateCustomSteppieTaskRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.updateCustomTask(
                        authentication.getName(), taskId, request
                )
        );
    }
    @PutMapping("/roadmap/{taskId}")
    public ResponseEntity<ScheduledTask> updateRoadmapTask(
            @PathVariable UUID taskId,
            @RequestBody UpdateCustomSteppieTaskRequest request,
            Authentication authentication
    ) {
        System.out.println("ROADMAP UPDATE CONTROLLER REACHED");
        System.out.println("USER: " + authentication.getName());
        System.out.println("TASK ID: " + taskId);

        return ResponseEntity.ok(
                scheduledTaskService.updateRoadmapTask(
                        authentication.getName(), taskId, request
                )
        );
    }
    @PutMapping("/reorder")
    public ResponseEntity<List<ScheduledTask>> reorderTasks(
            @RequestBody ReorderTasksRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.reorderTasks(
                        authentication.getName(),
                        request.scheduledDate(),
                        request.taskIds()
                )
        );
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<Void> deleteScheduledTask(
            @PathVariable UUID taskId,
            Authentication authentication
    ) {
        scheduledTaskService.deleteScheduledTask(
                authentication.getName(), taskId
        );

        return ResponseEntity.noContent().build();
    }

    public record ReorderTasksRequest(
            LocalDate scheduledDate,
            List<UUID> taskIds
    ) {
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<ScheduledTask>> getUpcomingTasks(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                scheduledTaskService.getUpcomingTasks(authentication.getName())
        );
    }
    @GetMapping("/overdue")
    public ResponseEntity<List<ScheduledTask>> getOverdueTasks(Authentication authentication) {
        return ResponseEntity.ok(
                scheduledTaskService.getOverdueTasks(authentication.getName()));
    }
}
