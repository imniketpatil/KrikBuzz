package com.krikbuzz.realtime.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record ChatMessageEvent(
        String type,
        UUID id,
        UUID userId,
        String userName,
        String text,
        LocalDateTime createdAt
) {}