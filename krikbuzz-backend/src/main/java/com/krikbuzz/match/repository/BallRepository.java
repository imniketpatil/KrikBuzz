
package com.krikbuzz.match.repository;

import com.krikbuzz.match.entity.Ball;
import com.krikbuzz.match.entity.Match;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BallRepository extends JpaRepository<Ball, UUID> {

    List<Ball> findByMatchIdOrderBySeqAsc(UUID matchId);

    List<Ball> findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
            UUID matchId,
            Long seq
    );

    Long countByMatchIdAndIsLegalDeliveryTrue(UUID matchId);

    Optional<Ball> findTopByMatch_IdOrderBySeqDesc(UUID matchId);

    long countByMatchIdAndInningsAndOverNumber(
            UUID matchId,
            Integer innings,
            Integer overNumber
    );
}
