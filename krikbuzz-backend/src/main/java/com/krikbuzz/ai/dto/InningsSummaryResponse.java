package com.krikbuzz.ai.dto;

import java.util.List;

public record InningsSummaryResponse(
        Integer innings,
        String battingTeam,
        Integer runs,
        Integer wickets,
        Integer legalBalls,
        String overs,
        Double runRate,
        Integer powerplayRuns,
        Integer powerplayWickets,
        List<FallOfWicketResponse> fallOfWickets
) {}