package com.krikbuzz.prediction.event;

import java.io.Serializable;
import java.util.UUID;

public record OverCompletedEvent(
        UUID matchId,
        Integer innings,
        Integer overNumber
)implements Serializable {}