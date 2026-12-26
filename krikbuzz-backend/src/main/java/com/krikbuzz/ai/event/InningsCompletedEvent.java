package com.krikbuzz.ai.event;

import java.io.Serializable;
import java.util.UUID;

public record InningsCompletedEvent(
        UUID matchId,
        Integer innings
) implements Serializable {
}