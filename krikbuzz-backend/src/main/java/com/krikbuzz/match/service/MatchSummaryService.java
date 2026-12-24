
package com.krikbuzz.match.service;

import com.krikbuzz.match.dto.MatchSummaryResponse;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.team.entity.Team;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MatchSummaryService {

    private final BallRepository ballRepository;
    private final MatchRepository matchRepository;

    @Transactional(readOnly = true)
    public MatchSummaryResponse getMatchSummary(UUID matchId) {

        // 1. Find match
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        // 2. Get innings statistics
        List<Object[]> inningsStats =
                ballRepository.getInningsStatistics(matchId);

        List<MatchSummaryResponse.InningsSummary> innings =
                new ArrayList<>();

        for (Object[] row : inningsStats) {

            int inningsNumber = ((Number) row[0]).intValue();
            int runs = ((Number) row[1]).intValue();
            int wickets = ((Number) row[2]).intValue();
            int legalBalls = ((Number) row[3]).intValue();

            Team team = inningsNumber == 1
                    ? match.getBattingFirst()
                    : match.getBowlingFirst();

            String overs = (legalBalls / 6)
                    + "." + (legalBalls % 6);

            double runRate = legalBalls == 0
                    ? 0.0
                    : (runs * 6.0) / legalBalls;

            innings.add(
                    new MatchSummaryResponse.InningsSummary(
                            inningsNumber,
                            team.getName(),
                            runs,
                            wickets,
                            overs,
                            Math.round(runRate * 100.0) / 100.0
                    )
            );
        }

        // 3. Find highest run scorer across both innings
        MatchSummaryResponse.PlayerPerformance highestRunScorer =
                null;

        for (int i = 1; i <= 2; i++) {

            List<Object[]> battingStats =
                    ballRepository.getBattingStatistics(matchId, i);

            if (!battingStats.isEmpty()) {

                Object[] topBatter = battingStats.get(0);

                int runs = ((Number) topBatter[1]).intValue();

                if (highestRunScorer == null ||
                        runs > highestRunScorer.runs()) {

                    Team team = i == 1
                            ? match.getBattingFirst()
                            : match.getBowlingFirst();

                    highestRunScorer =
                            new MatchSummaryResponse.PlayerPerformance(
                                    (String) topBatter[0],
                                    team.getName(),
                                    runs,
                                    null
                            );
                }
            }
        }

        // 4. Find highest wicket taker across both innings
        MatchSummaryResponse.PlayerPerformance highestWicketTaker =
                null;

        for (int i = 1; i <= 2; i++) {

            List<Object[]> bowlingStats =
                    ballRepository.getBowlingStatistics(matchId, i);

            if (!bowlingStats.isEmpty()) {

                Object[] topBowler = bowlingStats.get(0);

                int wickets = ((Number) topBowler[1]).intValue();

                if (highestWicketTaker == null ||
                        wickets > highestWicketTaker.wickets()) {

                    Team team = i == 1
                            ? match.getBowlingFirst()
                            : match.getBattingFirst();

                    highestWicketTaker =
                            new MatchSummaryResponse.PlayerPerformance(
                                    (String) topBowler[0],
                                    team.getName(),
                                    null,
                                    wickets
                            );
                }
            }
        }

        // 5. Return complete summary
        return new MatchSummaryResponse(
                match.getId(),
                match.getStatus(),
                match.getResultDescription(),
                innings,
                highestRunScorer,
                highestWicketTaker
        );
    }
}
