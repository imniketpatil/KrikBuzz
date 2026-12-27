package com.krikbuzz.match.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.UUID;

public record CreateMatchRequest(

        @NotNull(message = "Team 1 ID is required")
        UUID team1Id,

        @NotNull(message = "Team 2 ID is required")
        UUID team2Id,

        @NotBlank(message = "Venue is required")
        String venue,

        @NotNull(message = "Scheduled date is required")
        @FutureOrPresent(message = "Scheduled date cannot be in the past")
        LocalDateTime scheduledAt,

        @NotNull(message = "Total overs is required")
        @Min(value = 1, message = "Total overs must be at least 1")
        Integer totalOvers,

        boolean autoStartEnabled

) {}