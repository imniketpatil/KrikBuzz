
package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.MatchStatus;

import java.util.List;
import java.util.UUID;

public record MatchSummaryResponse(

        UUID matchId,

        MatchStatus status,

        String resultDescription,

        List<InningsSummary> innings,

        PlayerPerformance highestRunScorer,

        PlayerPerformance highestWicketTaker

) {

    public record InningsSummary(
            Integer innings,
            String team,
            Integer runs,
            Integer wickets,
            String overs,
            Double runRate
    ) {}

    public record PlayerPerformance(
            String player,
            String team,
            Integer runs,
            Integer wickets
    ) {}
}
