package com.krikbuzz.realtime.event;

import com.krikbuzz.realtime.dto.BallMessage;

import java.util.UUID;

public record BallCreatedEvent(
        UUID matchId,
        BallMessage ballMessage
) {
}