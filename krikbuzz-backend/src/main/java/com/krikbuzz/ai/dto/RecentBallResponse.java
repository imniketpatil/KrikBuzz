package com.krikbuzz.ai.dto;

public record RecentBallResponse(
        Long seq,
        Integer innings,
        Integer overNumber,
        Integer deliveryInOver,
        String striker,
        String bowler,
        Integer batterRuns,
        Integer totalRuns,
        Boolean isWicket,
        String wicketType,
        Boolean isLegalDelivery
) {}