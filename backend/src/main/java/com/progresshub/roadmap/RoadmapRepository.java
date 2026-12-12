
package com.progresshub.roadmap;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoadmapRepository extends JpaRepository<Roadmap, UUID> {

    List<Roadmap> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<Roadmap> findByIdAndUserId(UUID id, UUID userId);

    Optional<Roadmap> findByIdAndUser_Id(UUID roadmapId, UUID userId);
}
