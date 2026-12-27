
package com.progresshub.roadmap;

import com.progresshub.steppie.SteppieAiService;
import com.progresshub.user.User;
import com.progresshub.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final RoadmapStepRepository roadmapStepRepository;
    private final UserRepository userRepository;
    private final SteppieAiService steppieAiService;

    private final com.progresshub.steppie.StudyMaterialService studyMaterialService;
    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.transaction.support.TransactionTemplate transactionTemplate;

    public RoadmapService(
            RoadmapRepository roadmapRepository,
            RoadmapStepRepository roadmapStepRepository,
            UserRepository userRepository,
            SteppieAiService steppieAiService,
            com.progresshub.steppie.StudyMaterialService studyMaterialService
    ) {
        this.studyMaterialService = studyMaterialService;
        this.roadmapRepository = roadmapRepository;
        this.roadmapStepRepository = roadmapStepRepository;
        this.userRepository = userRepository;
        this.steppieAiService = steppieAiService;
    }

    public List<Roadmap> getUserRoadmaps(UUID userId) {
        return roadmapRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<RoadmapStepResponse> getRoadmapSteps(
            UUID userId,
            UUID roadmapId
    ) {
        verifyRoadmapOwnership(userId, roadmapId);

        return roadmapStepRepository
                .findAllByRoadmap_IdOrderByWeekNumberAscPositionAsc(roadmapId)
                .stream()
                .map(RoadmapStepResponse::from)
                .toList();
    }

    @Transactional(propagation = org.springframework.transaction.annotation.Propagation.NOT_SUPPORTED)
    public Roadmap generateAndSaveRoadmap(
            String userEmail, String goal,
            List<com.progresshub.steppie.ChatMessage> messages,
            String material) {
        if (goal == null || goal.trim().isEmpty()) {
            throw new IllegalArgumentException("Goal must not be blank");
        }
        String cleanedGoal = goal.trim();

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String query = cleanedGoal + (messages == null ? "" : messages.stream()
                .filter(m -> "user".equals(m.role()))
                .map(m -> " " + m.text())
                .collect(java.util.stream.Collectors.joining()));

        // Slow AI calls run with no transaction open
        String excerpts = studyMaterialService.relevantExcerpts(
                user.getId(), query.substring(0, Math.min(query.length(), 4000)), material);
        List<RoadmapStepData> generatedSteps =
                steppieAiService.generateRoadmap(cleanedGoal, messages, excerpts);

        if (generatedSteps == null || generatedSteps.isEmpty()) {
            throw new IllegalStateException("AI returned no roadmap steps");
        }

        // Short transaction, only for saving
        return transactionTemplate.execute(status -> {
            Roadmap roadmap = new Roadmap();
            roadmap.setUser(user);
            roadmap.setTitle(cleanedGoal.length() > 200
                    ? cleanedGoal.substring(0, 200) : cleanedGoal);
            roadmap.setGoal(cleanedGoal);
            roadmap.setSource("AI");
            roadmap.setStatus("DRAFT");
            Roadmap savedRoadmap = roadmapRepository.save(roadmap);

            List<RoadmapStep> stepsToSave = new ArrayList<>();
            for (RoadmapStepData data : generatedSteps) {
                Short week = data.weekNumber();
                int nextPosition = (int) stepsToSave.stream()
                        .filter(s -> s.getWeekNumber().equals(week))
                        .count() + 1;

                RoadmapStep step = new RoadmapStep();
                step.setRoadmap(savedRoadmap);
                step.setWeekNumber(week);
                step.setPosition(nextPosition);
                step.setTitle(data.title());
                step.setDescription(data.description());
                step.setEstimatedMinutes(data.estimatedMinutes());
                stepsToSave.add(step);
            }
            roadmapStepRepository.saveAll(stepsToSave);
            return savedRoadmap;
        });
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

        List<RoadmapStep> weekSteps =
                roadmapStepRepository
                        .findAllByRoadmap_IdAndWeekNumberOrderByPositionAsc(
                                roadmapId,
                                request.weekNumber()
                        );

        int nextPosition = weekSteps.size() + 1;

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
                .orElseThrow(() ->
                        new IllegalArgumentException("Roadmap step not found"));

        validateStepFields(
                request.weekNumber(),
                request.title(),
                request.estimatedMinutes()
        );

        Short oldWeek = step.getWeekNumber();
        Short newWeek = request.weekNumber();

        if (!oldWeek.equals(newWeek)) {
            List<RoadmapStep> oldWeekSteps =
                    roadmapStepRepository
                            .findAllByRoadmap_IdAndWeekNumberOrderByPositionAsc(
                                    roadmapId,
                                    oldWeek
                            );

            oldWeekSteps.removeIf(existing ->
                    existing.getId().equals(stepId));

            for (int i = 0; i < oldWeekSteps.size(); i++) {
                oldWeekSteps.get(i).setPosition(i + 1);
            }

            roadmapStepRepository.saveAll(oldWeekSteps);

            List<RoadmapStep> newWeekSteps =
                    roadmapStepRepository
                            .findAllByRoadmap_IdAndWeekNumberOrderByPositionAsc(
                                    roadmapId,
                                    newWeek
                            );

            step.setPosition(newWeekSteps.size() + 1);
        } else if (request.position() != null && request.position() > 0) {
            step.setPosition(request.position());
        }

        step.setWeekNumber(newWeek);
        step.setTitle(request.title().trim());
        step.setDescription(request.description());
        step.setEstimatedMinutes(request.estimatedMinutes());

        return RoadmapStepResponse.from(roadmapStepRepository.save(step));
    }



    @Transactional
    public void reorderSteps(
            UUID userId,
            UUID roadmapId,
            ReorderRoadmapStepsRequest request
    ) {
        Roadmap roadmap = roadmapRepository
                .findByIdAndUser_Id(roadmapId, userId)
                .orElseThrow(() ->
                        new RuntimeException("Roadmap not found")
                );

        Short weekNumber = request.weekNumber();

        if (weekNumber == null || weekNumber < 1) {
            throw new RuntimeException("Invalid week number");
        }

        List<RoadmapStep> weekSteps =
                roadmapStepRepository
                        .findAllByRoadmap_IdAndWeekNumberOrderByPositionAsc(
                                roadmapId,
                                weekNumber
                        );

        List<UUID> requestedIds = request.stepIds();

        if (requestedIds == null ||
                requestedIds.size() != weekSteps.size() ||
                requestedIds.stream().distinct().count() != requestedIds.size()) {
            throw new RuntimeException("Invalid step ordering");
        }

        Set<UUID> existingIds = weekSteps.stream()
                .map(RoadmapStep::getId)
                .collect(Collectors.toSet());

        if (!existingIds.equals(new HashSet<>(requestedIds))) {
            throw new RuntimeException(
                    "Submitted steps do not match the selected week"
            );
        }

        Map<UUID, RoadmapStep> stepsById = weekSteps.stream()
                .collect(Collectors.toMap(
                        RoadmapStep::getId,
                        step -> step
                ));

        // Phase 1: Move positions to a temporary positive range.
        int temporaryPosition = 1000000;

        for (UUID stepId : requestedIds) {
            RoadmapStep step = stepsById.get(stepId);
            step.setPosition(temporaryPosition++);
        }

        roadmapStepRepository.saveAll(weekSteps);
        roadmapStepRepository.flush();

        // Phase 2: Assign final consecutive positions.
        for (int i = 0; i < requestedIds.size(); i++) {
            RoadmapStep step = stepsById.get(requestedIds.get(i));
            step.setPosition(i + 1);
        }

        roadmapStepRepository.saveAll(weekSteps);
        roadmapStepRepository.flush();
    }



    @Transactional
    public void deleteStep(
            UUID userId,
            UUID roadmapId,
            UUID stepId
    ) {
        verifyRoadmapOwnership(userId, roadmapId);

        RoadmapStep step = roadmapStepRepository
                .findByIdAndRoadmap_Id(stepId, roadmapId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Roadmap step not found"));

        Short week = step.getWeekNumber();

        roadmapStepRepository.delete(step);
        roadmapStepRepository.flush();

        List<RoadmapStep> remainingSteps =
                roadmapStepRepository
                        .findAllByRoadmap_IdAndWeekNumberOrderByPositionAsc(
                                roadmapId,
                                week
                        );

        for (int i = 0; i < remainingSteps.size(); i++) {
            remainingSteps.get(i).setPosition(i + 1);
        }

        roadmapStepRepository.saveAll(remainingSteps);
    }

    private Roadmap verifyRoadmapOwnership(
            UUID userId,
            UUID roadmapId
    ) {
        return roadmapRepository.findByIdAndUserId(roadmapId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Roadmap not found"));
    }

    private void validateStepFields(
            Short weekNumber,
            String title,
            Integer estimatedMinutes
    ) {
        if (weekNumber == null || weekNumber < 1) {
            throw new IllegalArgumentException("Invalid week number");
        }

        if (title == null || title.trim().isEmpty()
                || title.trim().length() > 300) {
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
