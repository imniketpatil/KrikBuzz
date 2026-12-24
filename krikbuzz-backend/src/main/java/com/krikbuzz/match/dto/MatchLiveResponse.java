
package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.MatchStatus;

import java.util.UUID;

public record MatchLiveResponse(
        UUID matchId,
        MatchStatus status,
        int innings,
        String battingTeam,
        String bowlingTeam,
        String striker,
        String nonStriker,
        String currentBowler,
        int totalRuns,
        int wickets,
        String overs,
        double runRate
) {}
