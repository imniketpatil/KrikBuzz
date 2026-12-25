package com.krikbuzz.ai.dto;

public record PlayerBowlingStatsResponse(
        String bowlerName,
        Integer runsConceded,
        Integer legalBalls,
        Integer wickets,
        Double economy
) {}