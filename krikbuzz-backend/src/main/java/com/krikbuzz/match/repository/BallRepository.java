
package com.krikbuzz.match.repository;

import com.krikbuzz.match.entity.Ball;
import com.krikbuzz.match.entity.Match;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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

    @Query("""
        SELECT
            b.innings,
            SUM(b.totalRuns),
            SUM(CASE WHEN b.isWicket = true THEN 1 ELSE 0 END),
            SUM(CASE WHEN b.isLegalDelivery = true THEN 1 ELSE 0 END)
        FROM Ball b
        WHERE b.match.id = :matchId
        GROUP BY b.innings
        ORDER BY b.innings
    """)
    List<Object[]> getInningsStatistics(@Param("matchId") UUID matchId);

    @Query("""
        SELECT
            b.striker,
            SUM(b.batterRuns)
        FROM Ball b
        WHERE b.match.id = :matchId
          AND b.innings = :innings
        GROUP BY b.striker
        ORDER BY SUM(b.batterRuns) DESC
        """)
    List<Object[]> getBattingStatistics(
            @Param("matchId") UUID matchId,
            @Param("innings") Integer innings
    );

    @Query("""
        SELECT
            b.bowler,
            COUNT(b.id)
        FROM Ball b
        WHERE b.match.id = :matchId
          AND b.innings = :innings
          AND b.isWicket = true
          AND b.wicketType IN (
              com.krikbuzz.common.enums.WicketType.BOWLED,
              com.krikbuzz.common.enums.WicketType.CAUGHT,
              com.krikbuzz.common.enums.WicketType.LBW,
              com.krikbuzz.common.enums.WicketType.STUMPED,
              com.krikbuzz.common.enums.WicketType.HIT_WICKET,
              com.krikbuzz.common.enums.WicketType.CAUGHT_AND_BOWLED
          )
        GROUP BY b.bowler
        ORDER BY COUNT(b.id) DESC
    """)
    List<Object[]> getBowlingStatistics(
            @Param("matchId") UUID matchId,
            @Param("innings") Integer innings
    );

    @Query("""
        SELECT COALESCE(SUM(b.totalRuns), 0)
        FROM Ball b
        WHERE b.match.id = :matchId
        AND b.innings = :innings
        AND b.overNumber = :overNumber
    """)
    Integer calculateTotalRunsInOver(
            @Param("matchId") UUID matchId,
            @Param("innings") Integer innings,
            @Param("overNumber") Integer overNumber
    );

    long countByMatchIdAndInningsAndOverNumberAndIsLegalDeliveryTrue(
            UUID matchId,
            Integer innings,
            Integer overNumber
    );
}
