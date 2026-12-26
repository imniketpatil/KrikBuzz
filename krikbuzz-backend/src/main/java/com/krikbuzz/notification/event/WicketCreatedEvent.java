package com.krikbuzz.notification.event;

import java.io.Serializable;
import java.util.UUID;

public record WicketCreatedEvent(
        UUID matchId,
        Integer innings,
        Integer overNumber,
        Integer ballNumber,
        String batsmanName,
        String bowlerName,
        Integer totalRuns
) implements Serializable {
}