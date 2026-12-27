package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.dto.MatchPlayingXIResponse;
import com.krikbuzz.match.dto.SelectPlayingXIRequest;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.entity.MatchPlayingXI;
import com.krikbuzz.match.repository.MatchPlayingXIRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.player.entity.Player;
import com.krikbuzz.player.repository.PlayerRepository;
import com.krikbuzz.team.entity.Team;
import com.krikbuzz.team.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class MatchPlayingXIService {

    private final MatchPlayingXIRepository playingXIRepository;
    private final MatchRepository matchRepository;
    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;

    @Transactional(readOnly = true)
    public List<MatchPlayingXIResponse> getPlayingXI(
            UUID matchId,
            UUID teamId
    ) {

        // 1. Verify match exists
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found"));

        // 2. Verify team exists
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Team not found"));

        // 3. Verify team belongs to this match
        boolean isMatchTeam =
                team.getId().equals(match.getTeam1().getId()) ||
                        team.getId().equals(match.getTeam2().getId());

        if (!isMatchTeam) {
            throw new IllegalArgumentException(
                    "This team is not part of this match"
            );
        }

        // 4. Fetch Playing XI ordered by batting order
        List<MatchPlayingXI> playingXIList =
                playingXIRepository
                        .findByMatch_IdAndTeam_IdOrderByBattingOrderAsc(
                                matchId,
                                teamId
                        );

        // 5. Convert entities to response DTOs
        return playingXIList.stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public List<MatchPlayingXIResponse> selectPlayingXI(
            UUID matchId,
            UUID teamId,
            SelectPlayingXIRequest request
    ) {

        // 1. Find the match
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found"));

        // 2. Check match status
        if (match.getStatus() != MatchStatus.UPCOMING) {
            throw new IllegalArgumentException(
                    "Playing XI can only be selected before the match starts"
            );
        }

        // 3. Find the team
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Team not found"));

        // 4. Check whether this team belongs to this match
        boolean isMatchTeam =
                team.getId().equals(match.getTeam1().getId()) ||
                        team.getId().equals(match.getTeam2().getId());

        if (!isMatchTeam) {
            throw new IllegalArgumentException(
                    "This team is not part of this match"
            );
        }

        // 5. Check whether Playing XI is already selected
        if (playingXIRepository.countByMatch_IdAndTeam_Id(
                matchId, teamId) > 0) {
            throw new IllegalArgumentException(
                    "Playing XI is already selected for this team"
            );
        }

        // 6. Validate exactly 11 unique players
        List<UUID> playerIds = request.playerIds();

        if (playerIds == null || playerIds.size() != 11) {
            throw new IllegalArgumentException(
                    "Exactly 11 players must be selected"
            );
        }

        Set<UUID> uniquePlayerIds = new HashSet<>(playerIds);

        if (uniquePlayerIds.size() != 11) {
            throw new IllegalArgumentException(
                    "Duplicate players are not allowed"
            );
        }

        // 7. Validate captain and wicketkeeper selection
        if (!uniquePlayerIds.contains(request.captainId())) {
            throw new IllegalArgumentException(
                    "Captain must be part of the Playing XI"
            );
        }

        if (!uniquePlayerIds.contains(request.wicketKeeperId())) {
            throw new IllegalArgumentException(
                    "Wicketkeeper must be part of the Playing XI"
            );
        }

        // 8. Fetch all selected players
        List<Player> players =
                playerRepository.findAllById(playerIds);

        if (players.size() != 11) {
            throw new IllegalArgumentException(
                    "One or more selected players do not exist"
            );
        }

        Map<UUID, Player> playerMap = new HashMap<>();

        for (Player player : players) {
            playerMap.put(player.getId(), player);
        }

        // 9. Check whether all players belong to this team's squad
        Set<UUID> squadPlayerIds = new HashSet<>();

        for (Player player : team.getPlayers()) {
            squadPlayerIds.add(player.getId());
        }

        if (!squadPlayerIds.containsAll(uniquePlayerIds)) {
            throw new IllegalArgumentException(
                    "All selected players must belong to this team's squad"
            );
        }

        // 10. Create Playing XI records
        List<MatchPlayingXI> playingXIList = new ArrayList<>();

        for (int i = 0; i < playerIds.size(); i++) {

            UUID playerId = playerIds.get(i);
            Player player = playerMap.get(playerId);

            MatchPlayingXI playingXI = new MatchPlayingXI();

            playingXI.setMatch(match);
            playingXI.setTeam(team);
            playingXI.setPlayer(player);

            // List position determines batting order
            playingXI.setBattingOrder(i + 1);

            playingXI.setCaptain(
                    playerId.equals(request.captainId())
            );

            playingXI.setWicketKeeper(
                    playerId.equals(request.wicketKeeperId())
            );

            playingXIList.add(playingXI);
        }

        // 11. Save all 11 records
        List<MatchPlayingXI> savedRecords =
                playingXIRepository.saveAll(playingXIList);

        // 12. Convert entities into response DTOs
        return savedRecords.stream()
                .map(this::mapToResponse)
                .toList();
    }

    private MatchPlayingXIResponse mapToResponse(
            MatchPlayingXI playingXI
    ) {

        Player player = playingXI.getPlayer();

        return new MatchPlayingXIResponse(
                playingXI.getId(),
                playingXI.getMatch().getId(),
                playingXI.getTeam().getId(),
                player.getId(),
                player.getName(),
                player.getRole().name(),
                player.isCanBowl(),
                playingXI.getBattingOrder(),
                playingXI.isCaptain(),
                playingXI.isWicketKeeper()
        );
    }
}