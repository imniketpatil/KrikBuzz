package com.krikbuzz.ai.repository;

import com.krikbuzz.ai.entity.AICommentary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AICommentaryRepository
        extends JpaRepository<AICommentary, UUID> {

    List<AICommentary> findByMatch_IdOrderByBallSeqAsc(UUID matchId);

    boolean existsByMatch_IdAndBallSeq(UUID matchId, Long ballSeq);
}