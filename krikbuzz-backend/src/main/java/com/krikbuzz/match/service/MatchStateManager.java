
package com.krikbuzz.match.service;

import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Component
public class MatchStateManager {

    private final ConcurrentMap<UUID, MatchState> matchStates =
            new ConcurrentHashMap<>();

    // Initialize state for a new match
    public MatchState initializeMatch(
            UUID matchId,
            int totalOvers,
            String striker,
            String nonStriker
    ) {

        MatchState matchState = new MatchState();

        matchState.setInnings(1);
        matchState.setTotalRuns(0);
        matchState.setWickets(0);
        matchState.setLegalBalls(0);
        matchState.setTotalOvers(totalOvers);

        matchState.setStriker(striker);
        matchState.setNonStriker(nonStriker);

        MatchState existingState =
                matchStates.putIfAbsent(matchId, matchState);

        if (existingState != null) {
            throw new IllegalStateException(
                    "Match state already exists for: " + matchId
            );
        }

        return matchState;
    }

    // Retrieve the state of a particular match
    public MatchState getMatchState(UUID matchId) {

        MatchState matchState = matchStates.get(matchId);

        if (matchState == null) {
            throw new IllegalArgumentException(
                    "Match state not found for: " + matchId
            );
        }

        return matchState;
    }

    // Check whether a match state exists
    public boolean exists(UUID matchId) {
        return matchStates.containsKey(matchId);
    }

    // Remove match state
    public void removeMatchState(UUID matchId) {
        matchStates.remove(matchId);
    }
}
