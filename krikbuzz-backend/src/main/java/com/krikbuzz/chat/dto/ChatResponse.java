package com.krikbuzz.chat.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record ChatResponse(
        UUID id,
        UUID userId,
        String userName,
        UUID matchId,
        String text,
        LocalDateTime createdAt
) {}