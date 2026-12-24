package com.krikbuzz.match.dto;

import com.krikbuzz.common.enums.TossDecision;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record StartMatchRequest(

        @NotNull(message = "Toss winner team is required")
        UUID tossWinnerTeamId,

        @NotNull(message = "Toss decision is required")
        TossDecision tossDecision,

        @NotNull(message = "Striker is required")
        UUID strikerId,

        @NotNull(message = "Non-striker is required")
        UUID nonStrikerId,

        @NotNull(message = "Bowler is required")
        UUID bowlerId

) {}