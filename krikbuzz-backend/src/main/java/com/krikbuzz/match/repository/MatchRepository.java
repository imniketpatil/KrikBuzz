
package com.krikbuzz.match.repository;

import com.krikbuzz.match.entity.Match;
import com.krikbuzz.common.enums.MatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MatchRepository extends JpaRepository<Match, UUID> {

    List<Match> findByStatus(MatchStatus status);

    List<Match> findAllByOrderByScheduledAtAsc();
}
