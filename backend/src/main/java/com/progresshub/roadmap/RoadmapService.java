package com.progresshub.roadmap;

import com.progresshub.steppie.SteppieAiService;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final RoadmapStepRepository roadmapStepRepository;
    private final UserRepository userRepository;
    private final SteppieAiService steppieAiService;

    public RoadmapService(
            RoadmapRepository roadmapRepository,
            RoadmapStepRepository roadmapStepRepository,
            UserRepository userRepository,
            SteppieAiService steppieAiService
    ) {
        this.roadmapRepository = roadmapRepository;
        this.roadmapStepRepository = roadmapStepRepository;
        this.userRepository = userRepository;
        this.steppieAiService = steppieAiService;
    }

    public List<Roadmap> getUserRoadmaps(UUID userId) {
        return roadmapRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<RoadmapStepResponse> getRoadmapSteps(UUID userId, UUID roadmapId) {
        verifyRoadmapOwnership(userId, roadmapId);

        return roadmapStepRepository
                .findAllByRoadmap_IdOrderByWeekNumberAscPositionAsc(roadmapId)
                .stream()
                .map(RoadmapStepResponse::from)
                .toList();
    }

    @Transactional
    public Roadmap generateAndSaveRoadmap(String userEmail, String goal) {
        if (goal == null || goal.trim().isEmpty()) {
            throw new IllegalArgumentException("Goal must not be blank");
        }

        String cleanedGoal = goal.trim();

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        List<RoadmapStepData> generatedSteps =
                steppieAiService.generateRoadmap(cleanedGoal);

        if (generatedSteps == null || generatedSteps.isEmpty()) {
            throw new IllegalStateException("AI returned no roadmap steps");
        }

        Roadmap roadmap = new Roadmap();
        roadmap.setUser(user);
        roadmap.setTitle(cleanedGoal.length() > 200
                ? cleanedGoal.substring(0, 200)
                : cleanedGoal);
        roadmap.setGoal(cleanedGoal);
        roadmap.setSource("AI");
        roadmap.setStatus("DRAFT");

        Roadmap savedRoadmap = roadmapRepository.save(roadmap);

        List<RoadmapStep> stepsToSave = generatedSteps.stream()
                .sorted(Comparator
                        .comparing(RoadmapStepData::weekNumber)
                        .thenComparing(RoadmapStepData::position))
                .map(data -> {
                    RoadmapStep step = new RoadmapStep();
                    step.setRoadmap(savedRoadmap);
                    step.setWeekNumber(data.weekNumber());
                    step.setPosition(0); // Assigned sequentially below
                    step.setTitle(data.title());
                    step.setDescription(data.description());
                    step.setEstimatedMinutes(data.estimatedMinutes());
                    return step;
                })
                .toList();

        for (int i = 0; i < stepsToSave.size(); i++) {
            stepsToSave.get(i).setPosition(i + 1);
        }

        roadmapStepRepository.saveAll(stepsToSave);

        return savedRoadmap;
    }

    @Transactional
    public RoadmapStepResponse createStep(
            UUID userId,
            UUID roadmapId,
            RoadmapStepCreateRequest request
    ) {
        Roadmap roadmap = verifyRoadmapOwnership(userId, roadmapId);
        validateStepFields(
                request.weekNumber(),
                request.title(),
                request.estimatedMinutes()
        );

        List<RoadmapStep> existingSteps =
                roadmapStepRepository.findAllByRoadmap_IdOrderByWeekNumberAscPositionAsc(
                        roadmapId
                );

        int nextPosition = existingSteps.stream()
                .mapToInt(RoadmapStep::getPosition)
                .max()
                .orElse(0) + 1;

        RoadmapStep step = new RoadmapStep();
        step.setRoadmap(roadmap);
        step.setWeekNumber(request.weekNumber());
        step.setPosition(nextPosition);
        step.setTitle(request.title().trim());
        step.setDescription(request.description());
        step.setEstimatedMinutes(request.estimatedMinutes());

        return RoadmapStepResponse.from(roadmapStepRepository.save(step));
    }

    @Transactional
    public RoadmapStepResponse updateStep(
            UUID userId,
            UUID roadmapId,
            UUID stepId,
            RoadmapStepUpdateRequest request
    ) {
        verifyRoadmapOwnership(userId, roadmapId);

        RoadmapStep step = roadmapStepRepository
                .findByIdAndRoadmap_Id(stepId, roadmapId)
                .orElseThrow(() -> new IllegalArgumentException("Roadmap step not found"));

        validateStepFields(
                request.weekNumber(),
                request.title(),
                request.estimatedMinutes()
        );

        if (request.position() == null || request.position() < 1) {
            throw new IllegalArgumentException("Position must be greater than zero");
        }

        boolean positionTaken = roadmapStepRepository
                .findAllByRoadmap_IdOrderByWeekNumberAscPositionAsc(roadmapId)
                .stream()
                .anyMatch(existing ->
                        !existing.getId().equals(stepId)
                                && existing.getPosition().equals(request.position())
                );

        if (positionTaken) {
            throw new IllegalArgumentException(
                    "That position is already used by another step"
            );
        }

        step.setWeekNumber(request.weekNumber());
        step.setPosition(request.position());
        step.setTitle(request.title().trim());
        step.setDescription(request.description());
        step.setEstimatedMinutes(request.estimatedMinutes());

        return RoadmapStepResponse.from(roadmapStepRepository.save(step));
    }

    @Transactional
    public void deleteStep(UUID userId, UUID roadmapId, UUID stepId) {
        verifyRoadmapOwnership(userId, roadmapId);

        RoadmapStep step = roadmapStepRepository
                .findByIdAndRoadmap_Id(stepId, roadmapId)
                .orElseThrow(() -> new IllegalArgumentException("Roadmap step not found"));

        roadmapStepRepository.delete(step);
    }

    private Roadmap verifyRoadmapOwnership(UUID userId, UUID roadmapId) {
        return roadmapRepository.findByIdAndUserId(roadmapId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Roadmap not found"));
    }

    private void validateStepFields(
            Short weekNumber,
            String title,
            Integer estimatedMinutes
    ) {
        if (weekNumber == null || weekNumber < 1) {
            throw new IllegalArgumentException("Week number must be greater than zero");
        }

        if (title == null || title.trim().isEmpty() || title.trim().length() > 300) {
            throw new IllegalArgumentException(
                    "Title must contain between 1 and 300 characters"
            );
        }

        if (estimatedMinutes != null && estimatedMinutes < 1) {
            throw new IllegalArgumentException(
                    "Estimated minutes must be greater than zero"
            );
        }
    }
}