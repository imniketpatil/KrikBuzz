package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.MatchStatus;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record MatchResponseDto(
        UUID id,
        String team1Name,
        String team2Name,
        String venue,
        MatchStatus status,
        LocalDateTime scheduledAt,
        Integer totalOvers,
        String winningTeamName,
        String resultDescription,
        List<MatchSummaryResponse.InningsSummary> innings
) {
}