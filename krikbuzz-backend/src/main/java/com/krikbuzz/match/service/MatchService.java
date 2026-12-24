
package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.dto.CreateMatchRequest;
import com.krikbuzz.match.dto.TossResponse;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.entity.MatchPlayingXI;
import com.krikbuzz.match.repository.MatchPlayingXIRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.team.entity.Team;
import com.krikbuzz.team.repository.TeamRepository;

import lombok.RequiredArgsConstructor;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.krikbuzz.match.dto.StartMatchRequest;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchStateManager matchStateManager;
    private final TeamRepository teamRepository;
    private final TossService tossService;
    private final MatchPlayingXIRepository playingXIRepository;
    private final MatchStatePersistenceService matchStatePersistenceService;

    @Transactional
    public Match createMatch(CreateMatchRequest request) {

        if (request.team1Id().equals(request.team2Id())) {
            throw new IllegalArgumentException(
                    "A match must have two different teams"
            );
        }

        Team team1 = teamRepository.findById(request.team1Id())
                .orElseThrow(() ->
                        new IllegalArgumentException("Team 1 not found")
                );

        Team team2 = teamRepository.findById(request.team2Id())
                .orElseThrow(() ->
                        new IllegalArgumentException("Team 2 not found")
                );

        Match match = new Match();

        match.setTeam1(team1);
        match.setTeam2(team2);
        match.setVenue(request.venue());
        match.setScheduledAt(request.scheduledAt());
        match.setTotalOvers(request.totalOvers());
        match.setStatus(MatchStatus.UPCOMING);

        return matchRepository.save(match);
    }

    @Transactional
    public Match startMatch(UUID matchId) {

        Match match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        if (match.getStatus() != MatchStatus.UPCOMING) {
            throw new IllegalStateException(
                    "Only upcoming matches can be started"
            );
        }

        if (match.getTossWinner() == null ||
                match.getBattingFirst() == null ||
                match.getBowlingFirst() == null) {

            throw new IllegalStateException(
                    "Conduct the toss before starting the match"
            );
        }

        // Fetch both Playing XIs
        List<MatchPlayingXI> battingXI =
                playingXIRepository.findByMatch_IdAndTeam_IdOrderByBattingOrderAsc(
                        matchId,
                        match.getBattingFirst().getId()
                );

        List<MatchPlayingXI> bowlingXI =
                playingXIRepository.findByMatch_IdAndTeam_IdOrderByBattingOrderAsc(
                        matchId,
                        match.getBowlingFirst().getId()
                );

        if (battingXI.size() != 11 || bowlingXI.size() != 11) {
            throw new IllegalStateException(
                    "Both teams must have 11 selected players"
            );
        }

        // Opening batsmen
        MatchPlayingXI striker = battingXI.get(0);
        MatchPlayingXI nonStriker = battingXI.get(1);

        // Find eligible bowlers
        List<MatchPlayingXI> eligibleBowlers = bowlingXI.stream()
                .filter(xi -> xi.getPlayer().isCanBowl())
                .filter(xi -> {
                    String role = xi.getPlayer().getRole().name();

                    return role.equals("BOWLER") ||
                            role.equals("ALL_ROUNDER");
                })
                .toList();

        if (eligibleBowlers.isEmpty()) {
            throw new IllegalStateException(
                    "No eligible bowlers found in bowling team's Playing XI"
            );
        }

        // Select opening bowler
        MatchPlayingXI bowler = eligibleBowlers.get(
                java.util.concurrent.ThreadLocalRandom.current()
                        .nextInt(eligibleBowlers.size())
        );

        // Initialize match state
        matchStateManager.initializeMatch(
                matchId,
                match.getTotalOvers(),
                striker.getPlayer().getName(),
                nonStriker.getPlayer().getName()
        );

        MatchState matchState =
                matchStateManager.getMatchState(matchId);

        matchState.setCurrentBowler(
                bowler.getPlayer().getName()
        );

        // Initialize complete batting lineup
        matchState.setBattingLineup(
                battingXI.stream()
                        .map(xi -> xi.getPlayer().getName())
                        .toList()
        );

        // Initialize eligible bowling lineup
        matchState.setBowlingLineup(
                eligibleBowlers.stream()
                        .map(xi -> xi.getPlayer().getName())
                        .toList()
        );

        // Initialize active team IDs in MatchState
        matchState.setBattingTeamId(
                match.getBattingFirst().getId()
        );

        matchState.setBowlingTeamId(
                match.getBowlingFirst().getId()
        );

        // Initialize active teams in Match entity
        match.setCurrentBattingTeam(match.getBattingFirst());
        match.setCurrentBowlingTeam(match.getBowlingFirst());
        // Persist fully initialized match state
        matchStatePersistenceService.save(matchId, matchState);

        log.info("========== FIRST INNINGS INITIALIZED ==========");

        log.info("MatchState Batting Team ID: {}",
                matchState.getBattingTeamId());

        log.info("MatchState Bowling Team ID: {}",
                matchState.getBowlingTeamId());

        log.info("Match Entity Batting Team ID: {}",
                match.getCurrentBattingTeam().getId());

        log.info("Match Entity Bowling Team ID: {}",
                match.getCurrentBowlingTeam().getId());

        log.info("===============================================");
        // Start match
        match.setStatus(MatchStatus.LIVE);
        match.setStartedAt(LocalDateTime.now());

        return matchRepository.save(match);
    }

    @Transactional(readOnly = true)
    public List<Match> getAllMatches() {
        return matchRepository.findAllByOrderByScheduledAtAsc();
    }

    @Transactional
    public TossResponse conductToss(UUID matchId) {

        Match match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        if (match.getStatus() != MatchStatus.UPCOMING) {
            throw new IllegalStateException(
                    "Toss can only be conducted for upcoming matches"
            );
        }

        if (match.getTossWinner() != null) {
            throw new IllegalStateException(
                    "Toss has already been conducted"
            );
        }

        // Simulate toss
        TossService.TossResult result = tossService.conductToss(
                match.getTeam1(),
                match.getTeam2()
        );

        // Save toss result
        match.setTossWinner(result.tossWinner());
        match.setTossDecision(result.decision());
        match.setBattingFirst(result.battingFirst());
        match.setBowlingFirst(result.bowlingFirst());

        matchRepository.save(match);

        return new TossResponse(
                match.getId(),
                result.tossWinner().getId(),
                result.tossWinner().getName(),
                result.decision(),
                result.battingFirst().getName(),
                result.bowlingFirst().getName()
        );
    }
}
