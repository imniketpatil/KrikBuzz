package com.krikbuzz.match.simulator;

import org.springframework.stereotype.Component;
import com.krikbuzz.match.dto.DeliveryRequest;
import com.krikbuzz.match.service.MatchState;
import com.krikbuzz.common.enums.BoundaryType;

import java.util.Random;

@Component
public class DeliveryGenerator {

    private final Random random = new Random();

    public int generateRuns() {

        int probability = random.nextInt(100);

        if (probability < 30) {
            return 0;  // Dot ball
        } else if (probability < 55) {
            return 1;  // Single
        } else if (probability < 65) {
            return 2;  // Double
        } else if (probability < 67) {
            return 3;  // Triple
        } else if (probability < 82) {
            return 4;  // Four
        } else {
            return 6;  // Six
        }
    }

    public DeliveryRequest generateDelivery(MatchState state) {

        if (state.getCurrentBowler() == null ||
                state.getCurrentBowler().isBlank()) {
            throw new IllegalStateException(
                    "Current bowler is not initialized"
            );
        }

        int outcome = random.nextInt(100);

        int batterRuns = 0;
        int wideRuns = 0;
        int noBallRuns = 0;
        int completedRuns = 0;

        BoundaryType boundaryType = BoundaryType.NONE;

        if (outcome < 10) {
            // Wide
            wideRuns = 1;

        } else if (outcome < 15) {
            // No-ball
            noBallRuns = 1;

        } else {
            // Normal delivery
            batterRuns = generateRuns();

            if (batterRuns == 4) {
                boundaryType = BoundaryType.FOUR;
            } else if (batterRuns == 6) {
                boundaryType = BoundaryType.SIX;
            } else {
                completedRuns = batterRuns;
            }
        }

        return new DeliveryRequest(
                state.getInnings(),
                state.getStriker(),
                state.getNonStriker(),
                state.getCurrentBowler(),
                batterRuns,
                wideRuns,
                noBallRuns,
                0,
                0,
                0,
                completedRuns,
                boundaryType,
                false,
                null,
                null
        );
    }
}