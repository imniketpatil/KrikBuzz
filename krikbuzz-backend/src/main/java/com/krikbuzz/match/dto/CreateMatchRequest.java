package com.krikbuzz.match.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record CreateMatchRequest(

        @NotBlank(message = "Team 1 name is required")
        String team1Name,

        @NotBlank(message = "Team 2 name is required")
        String team2Name,

        @NotBlank(message = "Venue is required")
        String venue,

        @NotNull(message = "Scheduled date is required")
        @FutureOrPresent(message = "Scheduled date cannot be in the past")
        LocalDateTime scheduledAt,

        @NotNull(message = "Total overs is required")
        @Min(value = 1, message = "Total overs must be at least 1")
        Integer totalOvers

) {}