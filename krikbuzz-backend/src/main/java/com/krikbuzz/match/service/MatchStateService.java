
package com.krikbuzz.match.service;

import com.krikbuzz.match.dto.DeliveryRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MatchStateService {
    private final StrikeRotationService strikeRotationService;
    private final ScoringService scoringService;

    public void applyDelivery(
            MatchState matchState,
            DeliveryRequest request
    ) {

        // Calculate runs scored on this delivery
        int totalRuns = scoringService.calculateTotalRuns(request);

        // Update team score
        matchState.setTotalRuns(
                matchState.getTotalRuns() + totalRuns
        );

        // Update wickets
        if (request.isWicket()) {
            matchState.setWickets(
                    matchState.getWickets() + 1
            );
        }

        // Update legal balls
        if (scoringService.isLegalDelivery(request)) {
            matchState.setLegalBalls(
                    matchState.getLegalBalls() + 1
            );
        }

        strikeRotationService.updateStrikeAfterDelivery(
                matchState,
                request.completedRuns(),
                scoringService.isLegalDelivery(request)
        );
    }
}
