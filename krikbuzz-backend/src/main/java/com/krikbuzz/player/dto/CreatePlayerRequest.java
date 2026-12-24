package com.krikbuzz.player.dto;

import com.krikbuzz.player.entity.PlayerRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreatePlayerRequest(

        @NotBlank(message = "Player name cannot be blank")
        String name,

        @NotNull(message = "Player role is required")
        PlayerRole role,

        @NotNull(message = "Please specify whether the player can bowl")
        Boolean canBowl

) {}