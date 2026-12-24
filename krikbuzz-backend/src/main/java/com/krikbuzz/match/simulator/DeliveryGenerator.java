
package com.krikbuzz.match.simulator;

import org.springframework.stereotype.Component;
import com.krikbuzz.match.dto.DeliveryRequest;
import com.krikbuzz.match.service.MatchState;
import com.krikbuzz.common.enums.BoundaryType;
import com.krikbuzz.common.enums.WicketType;

import java.util.Random;

@Component
public class DeliveryGenerator {

    private final Random random = new Random();

    public int generateRuns() {

        int probability = random.nextInt(100);

        if (probability < 30) {
            return 0;
        } else if (probability < 55) {
            return 1;
        } else if (probability < 65) {
            return 2;
        } else if (probability < 67) {
            return 3;
        } else if (probability < 82) {
            return 4;
        } else {
            return 6;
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

        boolean isWicket = false;
        WicketType wicketType = null;

        BoundaryType boundaryType = BoundaryType.NONE;

        if (outcome < 10) {

            // Wide
            wideRuns = 1;

        } else if (outcome < 15) {

            // No-ball
            noBallRuns = 1;

        } else {

            // Normal delivery
            if (random.nextInt(100) < 20) {

                // Wicket delivery
                isWicket = true;
                batterRuns = 0;

                WicketType[] wicketTypes = {
                        WicketType.BOWLED,
                        WicketType.CAUGHT,
                        WicketType.LBW
                };

                wicketType = wicketTypes[
                        random.nextInt(wicketTypes.length)
                        ];

            } else {

                batterRuns = generateRuns();

                if (batterRuns == 4) {
                    boundaryType = BoundaryType.FOUR;
                } else if (batterRuns == 6) {
                    boundaryType = BoundaryType.SIX;
                } else {
                    completedRuns = batterRuns;
                }
            }
        }

        return new DeliveryRequest(
                batterRuns,
                wideRuns,
                noBallRuns,
                0,              // byeRuns
                0,              // legByeRuns
                0,              // penaltyRuns
                completedRuns,
                boundaryType,
                isWicket,
                wicketType
        );
    }
}
