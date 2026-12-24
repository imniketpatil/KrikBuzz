package com.krikbuzz.match.repository;

import com.krikbuzz.match.entity.MatchStateEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface MatchStateRepository
        extends JpaRepository<MatchStateEntity, UUID> {

    Optional<MatchStateEntity> findByMatch_Id(UUID matchId);

    boolean existsByMatch_Id(UUID matchId);

    void deleteByMatch_Id(UUID matchId);
}