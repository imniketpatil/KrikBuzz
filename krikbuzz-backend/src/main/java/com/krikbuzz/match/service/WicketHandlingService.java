
package com.krikbuzz.match.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class WicketHandlingService {

    public void handleWicket(
            MatchState matchState,
            String dismissedBatter
    ) {

        if (dismissedBatter == null || dismissedBatter.isBlank()) {
            throw new IllegalArgumentException(
                    "Dismissed batter must be provided"
            );
        }

        String striker = matchState.getStriker();
        String nonStriker = matchState.getNonStriker();

        // Verify that the dismissed player is currently batting
        boolean isStriker = dismissedBatter.equals(striker);
        boolean isNonStriker = dismissedBatter.equals(nonStriker);

        if (!isStriker && !isNonStriker) {
            throw new IllegalArgumentException(
                    "Dismissed batter is not currently batting: "
                            + dismissedBatter
            );
        }

        // Prevent duplicate dismissal
        if (!matchState.getDismissedBatsmen().add(dismissedBatter)) {
            throw new IllegalStateException(
                    "Batter has already been dismissed: "
                            + dismissedBatter
            );
        }

        // Check whether another batter is available
        if (matchState.getNextBatterIndex()
                >= matchState.getBattingLineup().size()) {

            log.info("All batters are dismissed. Innings complete.");
            return;
        }

        // Select next batter
        String nextBatter = matchState.getBattingLineup()
                .get(matchState.getNextBatterIndex());

        matchState.setNextBatterIndex(
                matchState.getNextBatterIndex() + 1
        );

        // Replace the dismissed batter
        if (isStriker) {
            matchState.setStriker(nextBatter);
        } else {
            matchState.setNonStriker(nextBatter);
        }

        log.info(
                "{} dismissed. {} comes to bat.",
                dismissedBatter,
                nextBatter
        );
    }
}
