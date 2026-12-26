package com.krikbuzz.ai.repository;

import com.krikbuzz.ai.entity.AIInningsSummary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AIInningsSummaryRepository
        extends JpaRepository<AIInningsSummary, UUID> {

    boolean existsByMatch_IdAndInnings(UUID matchId, Integer innings);

    List<AIInningsSummary> findByMatch_IdOrderByInningsAsc(UUID matchId);

    Optional<AIInningsSummary> findByMatch_IdAndInnings(
            UUID matchId,
            Integer innings
    );
}