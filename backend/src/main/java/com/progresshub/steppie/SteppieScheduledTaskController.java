
package com.progresshub.steppie;


import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.progresshub.task.UpdateDailyTaskStatusRequest;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@RestController
@RequestMapping("/api/steppie/scheduled-tasks")
public class SteppieScheduledTaskController {

    private final SteppieScheduledTaskService scheduledTaskService;

    public SteppieScheduledTaskController(
            SteppieScheduledTaskService scheduledTaskService) {
        this.scheduledTaskService = scheduledTaskService;
    }

    @PostMapping("/roadmaps/{roadmapId}")
    public List<SteppieScheduledTaskResponse> scheduleRoadmap(
            Authentication authentication,
            @PathVariable Long roadmapId) {

        return scheduledTaskService.scheduleRoadmap(
                        authentication.getName(), roadmapId)
                .stream()
                .map(SteppieScheduledTaskResponse::from)
                .toList();
    }

    @GetMapping
    public List<SteppieScheduledTaskResponse> getTasksForDate(
            Authentication authentication,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date) {

        return scheduledTaskService.getTasksForDate(
                        authentication.getName(), date)
                .stream()
                .map(SteppieScheduledTaskResponse::from)
                .toList();
    }

    @PatchMapping("/{id}/status")
    public SteppieScheduledTaskResponse updateStatus(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody UpdateDailyTaskStatusRequest request) {

        return SteppieScheduledTaskResponse.from(
                scheduledTaskService.updateStatus(
                        authentication.getName(),
                        id,
                        request.getStatus()
                )
        );
    }

    @PatchMapping("/{id}/date")
    public SteppieScheduledTaskResponse rescheduleTask(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody RescheduleSteppieTaskRequest request) {

        return SteppieScheduledTaskResponse.from(
                scheduledTaskService.rescheduleTask(
                        authentication.getName(),
                        id,
                        request.scheduledDate()
                )
        );
    }
    @GetMapping("/roadmaps/{roadmapId}")
    public List<SteppieScheduledTaskResponse> getTasksForRoadmap(
            Authentication authentication,
            @PathVariable Long roadmapId) {

        return scheduledTaskService.getTasksForRoadmap(
                        authentication.getName(),
                        roadmapId
                ).stream()
                .map(SteppieScheduledTaskResponse::from)
                .toList();
    }

    @PostMapping("/roadmaps/{roadmapId}/custom")
    public SteppieScheduledTaskResponse createCustomTask(
            Authentication authentication,
            @PathVariable Long roadmapId,
            @RequestBody CreateCustomSteppieTaskRequest request) {

        return SteppieScheduledTaskResponse.from(
                scheduledTaskService.createCustomTask(
                        authentication.getName(),
                        roadmapId,
                        request
                )
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteScheduledTask(
            Authentication authentication,
            @PathVariable Long id) {

        scheduledTaskService.deleteScheduledTask(
                authentication.getName(),
                id
        );
    }

    @PutMapping("/{id}/custom")
    public SteppieScheduledTaskResponse updateCustomTask(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody UpdateCustomSteppieTaskRequest request) {

        return SteppieScheduledTaskResponse.from(
                scheduledTaskService.updateCustomTask(
                        authentication.getName(),
                        id,
                        request
                )
        );
    }
}
