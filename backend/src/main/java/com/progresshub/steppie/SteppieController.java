package com.progresshub.steppie;

import com.progresshub.roadmap.Roadmap;
import com.progresshub.roadmap.RoadmapResponse;
import com.progresshub.roadmap.RoadmapService;
import com.progresshub.roadmap.RoadmapStepCreateRequest;
import com.progresshub.roadmap.RoadmapStepResponse;
import com.progresshub.roadmap.RoadmapStepUpdateRequest;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import com.progresshub.roadmap.ReorderRoadmapStepsRequest;
@RestController
@RequestMapping("/api/steppie")
public class SteppieController {

    private final RoadmapService roadmapService;
    private final UserRepository userRepository;

    public SteppieController(
            RoadmapService roadmapService,
            UserRepository userRepository
    ) {
        this.roadmapService = roadmapService;
        this.userRepository = userRepository;
    }

    @PostMapping("/roadmaps/generate")
    public ResponseEntity<RoadmapResponse> generateRoadmap(
            @RequestBody SteppieGoalRequest request,
            Authentication authentication
    ) {
        request.validate();
        Roadmap roadmap = roadmapService.generateAndSaveRoadmap(
                authentication.getName(),
                request.getGoal(),
                request.getMessages(),
                request.getMaterial()
        );

        UUID userId = getUserId(authentication);
        return ResponseEntity.ok(toResponse(userId, roadmap));
    }

    @GetMapping("/roadmaps")
    public ResponseEntity<List<RoadmapResponse>> getRoadmaps(
            Authentication authentication
    ) {
        UUID userId = getUserId(authentication);

        List<RoadmapResponse> responses = roadmapService.getUserRoadmaps(userId)
                .stream()
                .map(roadmap -> toResponse(userId, roadmap))
                .toList();

        return ResponseEntity.ok(responses);
    }

    @PostMapping("/roadmaps/{roadmapId}/steps")
    public ResponseEntity<RoadmapStepResponse> createStep(
            @PathVariable UUID roadmapId,
            @RequestBody RoadmapStepCreateRequest request,
            Authentication authentication
    ) {
        UUID userId = getUserId(authentication);

        return ResponseEntity.ok(
                roadmapService.createStep(userId, roadmapId, request)
        );
    }

    @PutMapping("/roadmaps/{roadmapId}/steps/{stepId}")
    public ResponseEntity<RoadmapStepResponse> updateStep(
            @PathVariable UUID roadmapId,
            @PathVariable UUID stepId,
            @RequestBody RoadmapStepUpdateRequest request,
            Authentication authentication
    ) {
        UUID userId = getUserId(authentication);

        return ResponseEntity.ok(
                roadmapService.updateStep(userId, roadmapId, stepId, request)
        );
    }

    @DeleteMapping("/roadmaps/{roadmapId}/steps/{stepId}")
    public ResponseEntity<Void> deleteStep(
            @PathVariable UUID roadmapId,
            @PathVariable UUID stepId,
            Authentication authentication
    ) {
        UUID userId = getUserId(authentication);
        roadmapService.deleteStep(userId, roadmapId, stepId);

        return ResponseEntity.noContent().build();
    }

    private UUID getUserId(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return user.getId();
    }

    private RoadmapResponse toResponse(UUID userId, Roadmap roadmap) {
        List<RoadmapStepResponse> steps =
                roadmapService.getRoadmapSteps(userId, roadmap.getId());

        return new RoadmapResponse(
                roadmap.getId(),
                roadmap.getTitle(),
                roadmap.getGoal(),
                roadmap.getCreatedAt().toInstant(),
                steps
        );
    }

    @PutMapping("/roadmaps/{roadmapId}/steps/reorder")
    public ResponseEntity<Void> reorderSteps(
            @PathVariable UUID roadmapId,
            @RequestBody ReorderRoadmapStepsRequest request,
            Authentication authentication
    ) {
        UUID userId = getUserId(authentication);

        roadmapService.reorderSteps(userId, roadmapId, request);

        return ResponseEntity.noContent().build();
    }
}