package com.krikbuzz.realtime.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record AIInningsSummaryEvent(
        String type,
        UUID id,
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