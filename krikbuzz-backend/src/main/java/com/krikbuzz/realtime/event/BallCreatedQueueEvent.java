package com.krikbuzz.realtime.event;

import java.io.Serializable;
import java.util.UUID;

public record BallCreatedQueueEvent(
        UUID matchId,
        Long seq,
        Integer innings,
        Integer overNumber,
        Integer deliveryInOver,
        String striker,
        String nonStriker,
        String bowler,
        Integer batterRuns,
        Integer totalRuns,
        Boolean isLegalDelivery,
        Boolean isWicket,
        String wicketType
) implements Serializable {
}