package com.krikbuzz.ai.dto;

public record PlayerComparisonResponse(
        String player1,
        String player2,
        Object player1Stats,
        Object player2Stats
) {}