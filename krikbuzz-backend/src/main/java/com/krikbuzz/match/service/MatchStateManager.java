
package com.krikbuzz.match.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Component
@RequiredArgsConstructor
public class MatchStateManager {

    private final ConcurrentMap<UUID, MatchState> matchStates =
            new ConcurrentHashMap<>();

    private final MatchStatePersistenceService persistenceService;

    // Initialize a new match
    public synchronized MatchState initializeMatch(
            UUID matchId,
            int totalOvers,
            String striker,
            String nonStriker
    ) {

        if (matchStates.containsKey(matchId)) {
            throw new IllegalStateException(
                    "Match state already exists for: " + matchId
            );
        }

        MatchState matchState = new MatchState();

        matchState.setInnings(1);
        matchState.setTotalRuns(0);
        matchState.setWickets(0);
        matchState.setLegalBalls(0);
        matchState.setTotalOvers(totalOvers);

        matchState.setStriker(striker);
        matchState.setNonStriker(nonStriker);

        // Save initial state in PostgreSQL
        persistenceService.save(matchId, matchState);

        matchStates.put(matchId, matchState);

        return matchState;
    }

    // Retrieve state, restoring it from PostgreSQL if necessary
    public MatchState getMatchState(UUID matchId) {

        return matchStates.computeIfAbsent(matchId, id ->
                persistenceService.restore(id)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Match state not found for: " + id
                                )
                        )
        );
    }

    // Check whether state exists in memory or database
    public boolean exists(UUID matchId) {

        if (matchStates.containsKey(matchId)) {
            return true;
        }

        return persistenceService.restore(matchId)
                .map(state -> {
                    matchStates.putIfAbsent(matchId, state);
                    return true;
                })
                .orElse(false);
    }

    // Remove state from memory
    public void removeMatchState(UUID matchId) {
        matchStates.remove(matchId);
    }
}
