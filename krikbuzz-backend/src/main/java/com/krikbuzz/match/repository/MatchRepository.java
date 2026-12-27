
package com.krikbuzz.match.repository;

import com.krikbuzz.match.entity.Match;
import com.krikbuzz.common.enums.MatchStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MatchRepository extends JpaRepository<Match, UUID> {

    List<Match> findByStatus(MatchStatus status);

    Page<Match> findAllByStatus(MatchStatus status, Pageable pageable);

    List<Match> findAllByOrderByScheduledAtAsc();

    List<Match> findByStatusAndScheduledAtLessThanEqual(
            MatchStatus status,
            LocalDateTime scheduledAt
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT m FROM Match m WHERE m.id = :matchId")
    Optional<Match> findByIdForUpdate(
            @Param("matchId") UUID matchId
    );

    Page<Match> findAllBy(Pageable pageable);
}
