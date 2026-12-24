
package com.krikbuzz.match.service;

import com.krikbuzz.match.dto.DeliveryRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchStateService {

    private final StrikeRotationService strikeRotationService;
    private final ScoringService scoringService;
    private final WicketHandlingService wicketHandlingService;

    public void applyDelivery(
            MatchState matchState,
            DeliveryRequest request
    ) {

        // 1. Calculate delivery runs
        int totalRuns = scoringService.calculateTotalRuns(request);

        // 2. Update team score
        matchState.setTotalRuns(
                matchState.getTotalRuns() + totalRuns
        );

        // 3. Check delivery legality
        boolean legalDelivery =
                scoringService.isLegalDelivery(request);

        // 4. Update legal balls
        if (legalDelivery) {
            matchState.setLegalBalls(
                    matchState.getLegalBalls() + 1
            );
        }

        // 5. Handle wicket
        if (request.isWicket()) {

            // For this MVP, assume the striker is dismissed.
            String dismissedBatter = matchState.getStriker();

            matchState.setWickets(
                    matchState.getWickets() + 1
            );

            wicketHandlingService.handleWicket(
                    matchState,
                    dismissedBatter
            );

            log.info(
                    "Wicket! Dismissed: {}, Total wickets: {}",
                    dismissedBatter,
                    matchState.getWickets()
            );
        }

        // 6. Handle strike rotation
        strikeRotationService.updateStrikeAfterDelivery(
                matchState,
                request.completedRuns(),
                legalDelivery
        );

        // 7. Rotate bowler after completed over
        if (legalDelivery && matchState.getLegalBalls() % 6 == 0) {
            rotateBowler(matchState);
        }
    }

    private void rotateBowler(MatchState matchState) {

        String previousBowler = matchState.getCurrentBowler();

        // Record completed over
        matchState.getOversBowledByBowler().merge(
                previousBowler,
                1,
                Integer::sum
        );

        int maxOversPerBowler =
                (matchState.getTotalOvers() + 4) / 5;

        // Find eligible bowlers
        List<String> eligibleBowlers =
                matchState.getBowlingLineup()
                        .stream()
                        .filter(bowler -> !bowler.equals(previousBowler))
                        .filter(bowler ->
                                matchState.getOversBowledByBowler()
                                        .getOrDefault(bowler, 0)
                                        < maxOversPerBowler
                        )
                        .toList();

        if (eligibleBowlers.isEmpty()) {
            throw new IllegalStateException(
                    "No eligible bowler available for the next over"
            );
        }

        int index = ThreadLocalRandom.current()
                .nextInt(eligibleBowlers.size());

        String nextBowler = eligibleBowlers.get(index);

        matchState.setCurrentBowler(nextBowler);

        log.info(
                "Over completed. Previous bowler: {}, Next bowler: {}",
                previousBowler,
                nextBowler
        );
    }
}
