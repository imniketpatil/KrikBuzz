package com.krikbuzz.team.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.UUID;

public record AddPlayersRequest(

        @NotEmpty(message = "At least one player ID is required")
        List<UUID> playerIds

) {}