
package com.krikbuzz.match.service;

import org.springframework.stereotype.Service;

@Service
public class StrikeRotationService {

    public void rotateStrike(MatchState matchState) {

        String currentStriker = matchState.getStriker();

        matchState.setStriker(matchState.getNonStriker());
        matchState.setNonStriker(currentStriker);
    }

    public void updateStrikeAfterDelivery(
            MatchState matchState,
            int completedRuns,
            boolean legalDelivery
    ) {

        // Odd completed runs change strike
        if (completedRuns % 2 != 0) {
            rotateStrike(matchState);
        }

        // Every six legal deliveries complete an over
        if (legalDelivery && matchState.getLegalBalls() % 6 == 0) {
            rotateStrike(matchState);
        }
    }
}
