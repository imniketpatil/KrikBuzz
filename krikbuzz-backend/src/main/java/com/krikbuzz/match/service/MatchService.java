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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.krikbuzz.match.dto.StartMatchRequest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchStateManager matchStateManager;
    private final TeamRepository teamRepository;
    private final TossService tossService;
    private final MatchPlayingXIRepository playingXIRepository;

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
    public Match startMatch(UUID matchId, StartMatchRequest request) {

        Match match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        if (match.getStatus() != MatchStatus.UPCOMING) {
            throw new IllegalStateException(
                    "Only upcoming matches can be started"
            );
        }

        // Match must have a toss result
        if (match.getTossWinner() == null ||
                match.getBattingFirst() == null ||
                match.getBowlingFirst() == null) {
            throw new IllegalStateException(
                    "Conduct the toss before starting the match"
            );
        }

        if (request.strikerId().equals(request.nonStrikerId())) {
            throw new IllegalArgumentException(
                    "Striker and non-striker cannot be the same player"
            );
        }

        // Get both teams' Playing XI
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

        // Validate striker and non-striker belong to batting XI
        MatchPlayingXI striker = battingXI.stream()
                .filter(xi -> xi.getPlayer().getId()
                        .equals(request.strikerId()))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Striker must belong to batting team"
                        )
                );

        MatchPlayingXI nonStriker = battingXI.stream()
                .filter(xi -> xi.getPlayer().getId()
                        .equals(request.nonStrikerId()))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Non-striker must belong to batting team"
                        )
                );

        // Validate bowler belongs to bowling XI
        MatchPlayingXI bowler = bowlingXI.stream()
                .filter(xi -> xi.getPlayer().getId()
                        .equals(request.bowlerId()))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Bowler must belong to bowling team"
                        )
                );

        if (!bowler.getPlayer().isCanBowl()) {
            throw new IllegalArgumentException(
                    "Selected player is not eligible to bowl"
            );
        }

        // Initialize match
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