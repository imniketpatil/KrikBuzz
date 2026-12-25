package com.krikbuzz.realtime.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record AICommentaryEvent(
        String type,
        UUID id,
        Long ballSeq,
        String commentary,
        LocalDateTime createdAt
) {}