package com.krikbuzz.team.dto;

import java.util.List;
import java.util.UUID;

public record TeamResponse(
        UUID id,
        String name,
        String shortName,
        String country,
        List<TeamPlayerResponse> players
) {

    public record TeamPlayerResponse(
            UUID id,
            String name,
            String role,
            boolean canBowl
    ) {}
}