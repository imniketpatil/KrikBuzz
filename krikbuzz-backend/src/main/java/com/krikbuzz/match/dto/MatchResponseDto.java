package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.common.enums.TossDecision;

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
        boolean autoStartEnabled,

        // Toss information
        UUID tossWinnerId,
        String tossWinner,
        TossDecision tossDecision,
        String battingFirst,
        String bowlingFirst,

        String winningTeamName,
        String resultDescription,
        Long lastBallSeq,
        List<MatchSummaryResponse.InningsSummary> innings
) {
}