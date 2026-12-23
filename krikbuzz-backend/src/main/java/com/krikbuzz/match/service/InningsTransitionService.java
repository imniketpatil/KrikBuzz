
package com.krikbuzz.match.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class InningsTransitionService {

    private final InningsProgressionService progressionService;

    public void startSecondInnings(
            MatchState matchState,
            String striker,
            String nonStriker
    ) {

        // Only allow transition after first innings is complete
        if (matchState.getInnings() != 1) {
            throw new IllegalStateException(
                    "First innings is not active"
            );
        }

        if (!progressionService.isInningsComplete(matchState)) {
            throw new IllegalStateException(
                    "First innings is not completed yet"
            );
        }

        // Preserve first innings score
        int firstInningsRuns = matchState.getTotalRuns();

        matchState.setFirstInningsRuns(firstInningsRuns);

        // Calculate second innings target
        matchState.setTargetRuns(
                progressionService.calculateTarget(firstInningsRuns)
        );

        // Start second innings
        matchState.setInnings(2);

        // Reset innings-specific statistics
        matchState.setTotalRuns(0);
        matchState.setWickets(0);
        matchState.setLegalBalls(0);

        // Set new opening batters
        matchState.setStriker(striker);
        matchState.setNonStriker(nonStriker);

        // Reset current bowler
        matchState.setCurrentBowler(null);
    }
}
