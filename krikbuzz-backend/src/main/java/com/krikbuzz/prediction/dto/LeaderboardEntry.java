package com.krikbuzz.prediction.dto;

import java.util.UUID;

public record LeaderboardEntry(
        UUID userId,
        String name,
        Long points,
        Integer rank
) {}