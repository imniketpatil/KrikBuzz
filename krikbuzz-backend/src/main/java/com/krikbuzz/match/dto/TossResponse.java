package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.TossDecision;
import java.util.UUID;

public record TossResponse(
        UUID matchId,
        UUID tossWinnerId,
        String tossWinner,
        TossDecision decision,
        String battingFirst,
        String bowlingFirst
) {}