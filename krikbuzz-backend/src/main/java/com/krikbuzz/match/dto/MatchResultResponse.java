package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.MatchResultType;
import com.krikbuzz.common.enums.MatchStatus;

import java.util.UUID;

public record MatchResultResponse(
        UUID matchId,
        MatchStatus status,
        String winningTeam,
        MatchResultType resultType,
        Integer winningMargin,
        String resultDescription
) {}