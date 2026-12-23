
package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.BoundaryType;
import com.krikbuzz.match.dto.DeliveryRequest;
import org.springframework.stereotype.Service;

@Service
public class ScoringService {

    public int calculateTotalRuns(DeliveryRequest request) {
        validateDelivery(request);

        return request.batterRuns()
                + request.wideRuns()
                + request.noBallRuns()
                + request.byeRuns()
                + request.legByeRuns()
                + request.penaltyRuns();
    }

    public int calculateTotalExtras(DeliveryRequest request) {
        validateDelivery(request);

        return request.wideRuns()
                + request.noBallRuns()
                + request.byeRuns()
                + request.legByeRuns()
                + request.penaltyRuns();
    }

    public boolean isLegalDelivery(DeliveryRequest request) {
        validateDelivery(request);

        return request.wideRuns() == 0
                && request.noBallRuns() == 0;
    }

    private void validateDelivery(DeliveryRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Delivery request cannot be null"
            );
        }

        // Wide and no-ball cannot occur together
        if (request.wideRuns() > 0 && request.noBallRuns() > 0) {
            throw new IllegalArgumentException(
                    "A delivery cannot be both wide and no-ball"
            );
        }


        // Byes and leg-byes cannot both be credited
        if (request.byeRuns() > 0 && request.legByeRuns() > 0) {
            throw new IllegalArgumentException(
                    "Byes and leg-byes cannot be combined"
            );
        }

        // Wide cannot be combined with batter runs or byes
        if (request.wideRuns() > 0 &&
                (request.batterRuns() > 0 ||
                        request.byeRuns() > 0 ||
                        request.legByeRuns() > 0)) {

            throw new IllegalArgumentException(
                    "Invalid scoring combination for a wide"
            );
        }

        // Byes and leg-byes cannot be batter runs
        if ((request.byeRuns() > 0 ||
                request.legByeRuns() > 0) &&
                request.batterRuns() > 0) {

            throw new IllegalArgumentException(
                    "Batter runs cannot be combined with byes or leg-byes"
            );
        }

        // Validate boundary information
        if (request.boundaryType() == null) {
            throw new IllegalArgumentException(
                    "Boundary type cannot be null"
            );
        }

        // Validate wicket information
        if (request.isWicket()) {
            if (request.wicketType() == null ||
                    request.dismissedBatter() == null ||
                    request.dismissedBatter().isBlank()) {

                throw new IllegalArgumentException(
                        "Wicket type and dismissed batter are required"
                );
            }
        } else if (request.wicketType() != null ||
                request.dismissedBatter() != null) {

            throw new IllegalArgumentException(
                    "Wicket details provided without a wicket"
            );
        }
    }
}
