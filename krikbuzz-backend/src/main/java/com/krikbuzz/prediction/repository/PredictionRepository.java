package com.krikbuzz.prediction.repository;

import com.krikbuzz.prediction.entity.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PredictionRepository extends JpaRepository<Prediction, UUID> {

    boolean existsByUser_IdAndMatch_IdAndInningsAndOverNumber(
            UUID userId,
            UUID matchId,
            Integer innings,
            Integer overNumber
    );

    List<Prediction> findByMatch_IdAndInningsAndOverNumber(
            UUID matchId,
            Integer innings,
            Integer overNumber
    );

    @Query("""
            SELECT p.user.id, p.user.name, SUM(p.points)
            FROM Prediction p
            WHERE p.match.id = :matchId
            GROUP BY p.user.id, p.user.name
            ORDER BY SUM(p.points) DESC
            """)
    List<Object[]> findLeaderboardByMatchId(@Param("matchId") UUID matchId);

    Optional<Prediction> findByUser_IdAndMatch_IdAndInningsAndOverNumber(
            UUID userId,
            UUID matchId,
            Integer innings,
            Integer overNumber
    );
}