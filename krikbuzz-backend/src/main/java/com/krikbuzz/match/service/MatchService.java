
package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.common.exceptions.BadRequestException;
import com.krikbuzz.match.dto.*;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.entity.MatchPlayingXI;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.repository.MatchPlayingXIRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.team.entity.Team;
import com.krikbuzz.team.repository.TeamRepository;

import lombok.RequiredArgsConstructor;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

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
    private final BallRepository ballRepository;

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

    @Transactional(readOnly = true)
    public Page<Match> getMatchesByStatus(
            String statusValue,
            Integer pageValue,
            Integer sizeValue
    ) {
        MatchStatus status = parseMatchStatus(statusValue);
        int page = pageValue == null ? 0 : pageValue;
        int size = sizeValue == null ? 10 : sizeValue;

        if (page < 0) {
            throw new BadRequestException("page must be greater than or equal to 0");
        }
        if (size <= 0) {
            throw new BadRequestException("size must be greater than 0");
        }
        if (size > 50) {
            throw new BadRequestException("size must not exceed 50");
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Order.asc("scheduledAt"), Sort.Order.asc("id"))
        );
        return matchRepository.findAllByStatus(status, pageable);
    }

    private MatchStatus parseMatchStatus(String statusValue) {
        if (statusValue == null || statusValue.isBlank()) {
            throw new BadRequestException(
                    "status is required and must be LIVE, UPCOMING, or COMPLETED"
            );
        }

        try {
            return MatchStatus.valueOf(statusValue.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw new BadRequestException(
                    "Invalid status. Allowed values are LIVE, UPCOMING, and COMPLETED"
            );
        }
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

    @Transactional(readOnly = true)
    public Page<MatchResponseDto> getMatches(
            String statusValue,
            Integer pageValue,
            Integer sizeValue
    ) {
        int page = pageValue == null ? 0 : pageValue;
        int size = sizeValue == null ? 10 : sizeValue;

        if (page < 0) {
            throw new BadRequestException(
                    "page must be greater than or equal to 0"
            );
        }

        if (size <= 0) {
            throw new BadRequestException(
                    "size must be greater than 0"
            );
        }

        if (size > 50) {
            throw new BadRequestException(
                    "size must not exceed 50"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.asc("scheduledAt"),
                        Sort.Order.asc("id")
                )
        );

        // 1. Fetch paginated matches
        Page<Match> matches;

        if (statusValue == null || statusValue.isBlank()) {
            matches = matchRepository.findAllBy(pageable);
        } else {
            MatchStatus status = parseMatchStatus(statusValue);
            matches = matchRepository.findAllByStatus(status, pageable);
        }

        // 2. Extract match IDs from the current page
        List<UUID> matchIds = matches.getContent()
                .stream()
                .map(Match::getId)
                .toList();

        // 3. Handle empty page
        if (matchIds.isEmpty()) {
            return matches.map(match ->
                    mapToMatchResponse(match, List.of())
            );
        }

        // 4. Fetch innings statistics for all matches in one query
        List<Object[]> inningsStats =
                ballRepository.getInningsStatisticsForMatches(matchIds);

        // 5. Create a lookup map for matches
        Map<UUID, Match> matchById = matches.getContent()
                .stream()
                .collect(Collectors.toMap(
                        Match::getId,
                        Function.identity()
                ));

        // 6. Group innings statistics by match ID
        Map<UUID, List<MatchSummaryResponse.InningsSummary>> inningsByMatch =
                new HashMap<>();

        for (Object[] row : inningsStats) {

            UUID matchId = (UUID) row[0];

            int inningsNumber = ((Number) row[1]).intValue();
            int runs = ((Number) row[2]).intValue();
            int wickets = ((Number) row[3]).intValue();
            int legalBalls = ((Number) row[4]).intValue();

            Match match = matchById.get(matchId);

            if (match == null) {
                continue;
            }

            // Determine batting team
            Team battingTeam = inningsNumber == 1
                    ? match.getBattingFirst()
                    : match.getBowlingFirst();

            // Convert legal balls into cricket overs
            String overs = (legalBalls / 6)
                    + "." + (legalBalls % 6);

            // Calculate run rate
            double runRate = legalBalls == 0
                    ? 0.0
                    : (runs * 6.0) / legalBalls;

            // Create innings DTO
            MatchSummaryResponse.InningsSummary innings =
                    new MatchSummaryResponse.InningsSummary(
                            inningsNumber,
                            battingTeam != null
                                    ? battingTeam.getName()
                                    : null,
                            runs,
                            wickets,
                            overs,
                            Math.round(runRate * 100.0) / 100.0
                    );

            // Group innings by match ID
            inningsByMatch
                    .computeIfAbsent(matchId, id -> new ArrayList<>())
                    .add(innings);
        }

        // 7. Map matches to response DTOs
        return matches.map(match ->
                mapToMatchResponse(
                        match,
                        inningsByMatch.getOrDefault(
                                match.getId(),
                                List.of()
                        )
                )
        );
    }

    private MatchResponseDto mapToMatchResponse(
            Match match,
            List<MatchSummaryResponse.InningsSummary> innings
    ) {
        return new MatchResponseDto(
                match.getId(),
                match.getTeam1().getName(),
                match.getTeam2().getName(),
                match.getVenue(),
                match.getStatus(),
                match.getScheduledAt(),
                match.getTotalOvers(),
                match.getWinningTeam() != null
                        ? match.getWinningTeam().getName()
                        : null,
                match.getResultDescription(),
                innings
        );
    }
}
