package com.krikbuzz.ai.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record AIInningsSummaryResponse(
        UUID id,
        UUID matchId,
        Integer innings,
        String teamName,
        Integer totalRuns,
        Integer wickets,
        Integer legalBalls,
        Double runRate,
        List<String> highlights,
        LocalDateTime createdAt
) {
}