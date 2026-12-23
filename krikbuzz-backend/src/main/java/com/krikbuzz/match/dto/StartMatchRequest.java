package com.krikbuzz.match.dto;

import jakarta.validation.constraints.NotBlank;

public record StartMatchRequest(

        @NotBlank(message = "Striker is required")
        String striker,

        @NotBlank(message = "Non-striker is required")
        String nonStriker,

        @NotBlank(message = "Bowler is required")
        String bowler

) {}