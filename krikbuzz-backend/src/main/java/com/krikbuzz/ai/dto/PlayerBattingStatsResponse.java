package com.krikbuzz.ai.dto;

public record PlayerBattingStatsResponse(
        String playerName,
        Integer runs,
        Integer ballsFaced,
        Integer fours,
        Integer sixes,
        Double strikeRate
) {}