package com.krikbuzz.match.dto;

import java.util.UUID;

public record MatchPlayingXIResponse(
        UUID id,
        UUID matchId,
        UUID teamId,
        UUID playerId,
        String playerName,
        String playerRole,
        boolean canBowl,
        Integer battingOrder,
        boolean captain,
        boolean wicketKeeper
) {}