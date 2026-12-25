package com.krikbuzz.ai.dto;

import java.util.UUID;

public record MatchSummaryResponse(

        UUID matchId,

        String team1,

        String team2,

        String venue,

        String status,

        Integer innings,

        String battingTeam,

        String bowlingTeam,

        Integer totalRuns,

        Integer wickets,

        Integer completedOvers,

        Integer ballsInCurrentOver,

        Integer totalOvers,

        Double runRate,

        Integer targetRuns,

        String striker,

        String nonStriker,

        String currentBowler,

        String resultDescription,
        String winningTeam,
        Integer firstInningsRuns,
        Boolean completed

) {}