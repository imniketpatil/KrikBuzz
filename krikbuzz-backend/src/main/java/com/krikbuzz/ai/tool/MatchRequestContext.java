package com.krikbuzz.ai.tool;

import java.util.UUID;

public final class MatchRequestContext {

    private static final ThreadLocal<UUID> MATCH_ID = new ThreadLocal<>();

    private MatchRequestContext() {}

    public static void setMatchId(UUID matchId) {
        MATCH_ID.set(matchId);
    }

    public static UUID getMatchId() {
        UUID matchId = MATCH_ID.get();

        if (matchId == null) {
            throw new IllegalStateException("Match ID not available");
        }

        return matchId;
    }

    public static void clear() {
        MATCH_ID.remove();
    }
}