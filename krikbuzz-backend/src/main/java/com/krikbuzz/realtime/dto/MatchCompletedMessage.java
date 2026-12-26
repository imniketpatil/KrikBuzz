package com.krikbuzz.realtime.dto;

import com.krikbuzz.match.dto.MatchSummaryResponse;

import java.util.UUID;

public record MatchCompletedMessage(
        String type,
        UUID matchId,
        MatchSummaryResponse summary
) {
}