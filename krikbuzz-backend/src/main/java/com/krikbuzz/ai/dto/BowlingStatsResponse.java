package com.krikbuzz.ai.dto;

public record BowlingStatsResponse(
        String bowlerName,
        Integer wickets
) {}