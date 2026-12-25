package com.krikbuzz.ai.service;

import com.krikbuzz.ai.dto.*;
import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.entity.Ball;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.match.service.MatchState;
import com.krikbuzz.match.service.MatchStateManager;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchStatisticsService {

    private final MatchRepository matchRepository;
    private final MatchStateManager matchStateManager;
    private final BallRepository ballRepository;

    public MatchSummaryResponse getMatchSummary(UUID matchId) {

        // 1. Fetch match information from PostgreSQL
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found: " + matchId)
                );

        // 2. Retrieve current live match state
        MatchState state = matchStateManager.getMatchState(matchId);

        // 3. Prepare response
        return new MatchSummaryResponse(
                match.getId(),
                match.getTeam1().getName(),
                match.getTeam2().getName(),
                match.getVenue(),
                match.getStatus().name(),
                state.getInnings(),
                match.getCurrentBattingTeam() != null
                        ? match.getCurrentBattingTeam().getName() : null,
                match.getCurrentBowlingTeam() != null
                        ? match.getCurrentBowlingTeam().getName() : null,
                state.getTotalRuns(),
                state.getWickets(),
                state.getCurrentOver(),
                state.getBallsInCurrentOver(),
                state.getTotalOvers(),
                state.getRunRate(),
                state.getTargetRuns(),
                state.getStriker(),
                state.getNonStriker(),
                state.getCurrentBowler(),
                match.getResultDescription(),
                match.getWinningTeam() != null
                        ? match.getWinningTeam().getName() : null,
                state.getFirstInningsRuns(),
                match.getStatus() == MatchStatus.COMPLETED
        );
    }

    public List<BattingStatsResponse> getBattingStats(
            UUID matchId,
            Integer innings
    ) {
        return ballRepository.getBattingStatistics(matchId, innings)
                .stream()
                .map(row -> new BattingStatsResponse(
                        (String) row[0],
                        ((Number) row[1]).intValue()
                ))
                .toList();
    }

    public List<BowlingStatsResponse> getBowlingStats(
            UUID matchId,
            Integer innings
    ) {
        return ballRepository.getBowlingStatistics(matchId, innings)
                .stream()
                .map(row -> new BowlingStatsResponse(
                        (String) row[0],
                        ((Number) row[1]).intValue()
                ))
                .toList();
    }

    public List<OverDetailsResponse> getOverDetails(
            UUID matchId,
            Integer innings,
            Integer overNumber
    ) {
        return ballRepository
                .findByMatch_IdAndInningsAndOverNumberOrderByDeliveryInOverAsc(
                        matchId,
                        innings,
                        overNumber
                )
                .stream()
                .map(ball -> new OverDetailsResponse(
                        ball.getInnings(),
                        ball.getOverNumber(),
                        ball.getDeliveryInOver(),
                        ball.getStriker(),
                        ball.getNonStriker(),
                        ball.getBowler(),
                        ball.getBatterRuns(),
                        ball.getTotalRuns(),
                        ball.getWideRuns(),
                        ball.getNoBallRuns(),
                        ball.getByeRuns(),
                        ball.getLegByeRuns(),
                        ball.getIsWicket(),
                        ball.getWicketType() != null
                                ? ball.getWicketType().name() : null,
                        ball.getDismissedBatter(),
                        ball.getBoundaryType().name(),
                        ball.getIsLegalDelivery()
                ))
                .toList();
    }

    public List<RecentBallResponse> getRecentBalls(
            UUID matchId,
            Integer limit
    ) {
        // Restrict the number of deliveries returned
        int safeLimit = Math.max(1, Math.min(limit, 30));

        List<Ball> balls = ballRepository.findByMatch_IdOrderBySeqDesc(
                matchId,
                PageRequest.of(0, safeLimit)
        );

        List<RecentBallResponse> response = balls.stream()
                .map(ball -> new RecentBallResponse(
                        ball.getSeq(),
                        ball.getInnings(),
                        ball.getOverNumber(),
                        ball.getDeliveryInOver(),
                        ball.getStriker(),
                        ball.getBowler(),
                        ball.getBatterRuns(),
                        ball.getTotalRuns(),
                        ball.getIsWicket(),
                        ball.getWicketType() != null
                                ? ball.getWicketType().name() : null,
                        ball.getIsLegalDelivery()
                ))
                .collect(Collectors.toCollection(ArrayList::new));

        // Return deliveries in chronological order
        Collections.reverse(response);

        return response;
    }

    public PlayerBattingStatsResponse getPlayerBattingStats(
            UUID matchId,
            Integer innings,
            String playerName
    ) {
        List<Object[]> results = ballRepository.getPlayerBattingStatistics(
                matchId,
                innings,
                playerName
        );

        if (results.isEmpty()) {
            throw new IllegalArgumentException(
                    "No batting statistics found for: " + playerName
            );
        }

        Object[] row = results.get(0);

        int runs = ((Number) row[1]).intValue();
        int ballsFaced = ((Number) row[2]).intValue();
        int fours = ((Number) row[3]).intValue();
        int sixes = ((Number) row[4]).intValue();

        double strikeRate = ballsFaced == 0
                ? 0.0
                : (double) runs * 100 / ballsFaced;

        return new PlayerBattingStatsResponse(
                (String) row[0],
                runs,
                ballsFaced,
                fours,
                sixes,
                Math.round(strikeRate * 100.0) / 100.0
        );
    }

    public PlayerBowlingStatsResponse getPlayerBowlingStats(
            UUID matchId,
            Integer innings,
            String bowlerName
    ) {
        List<Object[]> results =
                ballRepository.getPlayerBowlingStatistics(
                        matchId, innings, bowlerName
                );

        if (results.isEmpty()) {
            throw new IllegalArgumentException(
                    "Bowling statistics not found for " + bowlerName
            );
        }

        Object[] row = results.get(0);

        int runs = ((Number) row[1]).intValue();
        int legalBalls = ((Number) row[2]).intValue();
        int wickets = ((Number) row[3]).intValue();

        double economy = legalBalls == 0
                ? 0.0
                : (double) runs * 6 / legalBalls;

        return new PlayerBowlingStatsResponse(
                (String) row[0],
                runs,
                legalBalls,
                wickets,
                Math.round(economy * 100.0) / 100.0
        );
    }

    public List<PlayerBattingStatsResponse> getBattingStatsAgainstBowler(
            UUID matchId,
            Integer innings,
            String bowlerName
    ) {
        return ballRepository.getBattingStatisticsAgainstBowler(
                        matchId, innings, bowlerName
                )
                .stream()
                .map(row -> {
                    int runs = ((Number) row[1]).intValue();
                    int balls = ((Number) row[2]).intValue();

                    double strikeRate = balls == 0
                            ? 0.0
                            : (double) runs * 100 / balls;

                    return new PlayerBattingStatsResponse(
                            (String) row[0],
                            runs,
                            balls,
                            ((Number) row[3]).intValue(),
                            ((Number) row[4]).intValue(),
                            Math.round(strikeRate * 100.0) / 100.0
                    );
                })
                .toList();
    }


    public InningsSummaryResponse getInningsSummary(
            UUID matchId,
            Integer innings
    ) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found")
                );

        List<Ball> balls =
                ballRepository.findByMatch_IdAndInningsOrderBySeqAsc(
                        matchId, innings
                );

        if (balls.isEmpty()) {
            throw new IllegalArgumentException(
                    "No deliveries found for innings " + innings
            );
        }

        int runs = 0;
        int wickets = 0;
        int legalBalls = 0;
        int powerplayRuns = 0;
        int powerplayWickets = 0;

        List<FallOfWicketResponse> fallOfWickets =
                new ArrayList<>();

        for (Ball ball : balls) {

            runs += ball.getTotalRuns();

            if (ball.getIsLegalDelivery()) {
                legalBalls++;
            }

            if (ball.getOverNumber() <= 6) {
                powerplayRuns += ball.getTotalRuns();
            }

            if (Boolean.TRUE.equals(ball.getIsWicket())) {

                wickets++;

                if (ball.getOverNumber() <= 6) {
                    powerplayWickets++;
                }

                fallOfWickets.add(new FallOfWicketResponse(
                        wickets,
                        runs,
                        ball.getDismissedBatter(),
                        ball.getOverNumber(),
                        ball.getDeliveryInOver()
                ));
            }
        }

        String battingTeam = innings == 1
                ? match.getBattingFirst().getName()
                : match.getBowlingFirst().getName();

        double runRate = legalBalls == 0
                ? 0.0
                : (double) runs * 6 / legalBalls;

        String overs = (legalBalls / 6) + "." + (legalBalls % 6);

        return new InningsSummaryResponse(
                innings,
                battingTeam,
                runs,
                wickets,
                legalBalls,
                overs,
                Math.round(runRate * 100.0) / 100.0,
                powerplayRuns,
                powerplayWickets,
                fallOfWickets
        );
    }

    public PlayerComparisonResponse compareBatters(
            UUID matchId,
            Integer innings,
            String player1,
            String player2
    ) {
        PlayerBattingStatsResponse stats1 =
                getPlayerBattingStats(matchId, innings, player1);

        PlayerBattingStatsResponse stats2 =
                getPlayerBattingStats(matchId, innings, player2);

        return new PlayerComparisonResponse(
                player1,
                player2,
                stats1,
                stats2
        );
    }

    public PlayerComparisonResponse compareBowlers(
            UUID matchId,
            Integer innings,
            String bowler1,
            String bowler2
    ) {
        PlayerBowlingStatsResponse stats1 =
                getPlayerBowlingStats(matchId, innings, bowler1);

        PlayerBowlingStatsResponse stats2 =
                getPlayerBowlingStats(matchId, innings, bowler2);

        return new PlayerComparisonResponse(
                bowler1,
                bowler2,
                stats1,
                stats2
        );
    }
}