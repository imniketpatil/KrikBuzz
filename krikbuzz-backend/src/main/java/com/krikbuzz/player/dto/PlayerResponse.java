package com.krikbuzz.player.dto;

import com.krikbuzz.player.entity.PlayerRole;

import java.util.UUID;

public record PlayerResponse(
        UUID id,
        String name,
        PlayerRole role,
        boolean canBowl
) {}