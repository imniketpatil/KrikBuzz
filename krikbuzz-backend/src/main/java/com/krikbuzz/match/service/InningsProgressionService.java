
package com.krikbuzz.match.service;

import org.springframework.stereotype.Service;

@Service
public class InningsProgressionService {

    private static final int MAX_WICKETS = 10;

    public boolean isInningsComplete(MatchState matchState) {

        // All wickets lost
        if (matchState.getWickets() >= MAX_WICKETS) {
            return true;
        }

        // Maximum overs completed
        int maximumLegalBalls = matchState.getTotalOvers() * 6;

        if (matchState.getLegalBalls() >= maximumLegalBalls) {
            return true;
        }

        // Second innings has reached its target
        if (matchState.getInnings() == 2
                && matchState.getTargetRuns() != null
                && matchState.getTotalRuns() >= matchState.getTargetRuns()) {
            return true;
        }

        return false;
    }

    public boolean isMatchComplete(MatchState matchState) {

        return matchState.getInnings() == 2
                && isInningsComplete(matchState);
    }

    public int calculateTarget(int firstInningsRuns) {
        return firstInningsRuns + 1;
    }
}
