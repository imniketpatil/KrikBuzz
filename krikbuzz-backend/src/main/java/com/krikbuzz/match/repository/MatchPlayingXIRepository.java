package com.krikbuzz.match.repository;

import com.krikbuzz.match.entity.MatchPlayingXI;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MatchPlayingXIRepository
        extends JpaRepository<MatchPlayingXI, UUID> {

    List<MatchPlayingXI> findByMatch_IdAndTeam_IdOrderByBattingOrderAsc(
            UUID matchId,
            UUID teamId
    );

    List<MatchPlayingXI> findByMatch_Id(UUID matchId);

    boolean existsByMatch_IdAndPlayer_Id(
            UUID matchId,
            UUID playerId
    );

    boolean existsByMatch_IdAndTeam_IdAndCaptainTrue(
            UUID matchId,
            UUID teamId
    );

    boolean existsByMatch_IdAndTeam_IdAndWicketKeeperTrue(
            UUID matchId,
            UUID teamId
    );

    long countByMatch_IdAndTeam_Id(
            UUID matchId,
            UUID teamId
    );
}