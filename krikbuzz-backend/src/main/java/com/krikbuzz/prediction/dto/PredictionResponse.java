package com.krikbuzz.prediction.dto;

import java.util.UUID;

public record PredictionResponse(
        UUID id,
        UUID matchId,
        Integer innings,
        Integer over,
        String bucket,
        Integer points
) {
}