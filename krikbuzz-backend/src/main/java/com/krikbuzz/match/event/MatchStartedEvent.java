package com.krikbuzz.match.event;

import java.util.UUID;

public record MatchStartedEvent(UUID matchId) {
}