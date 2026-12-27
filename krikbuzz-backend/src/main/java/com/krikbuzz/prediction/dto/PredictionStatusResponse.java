package com.krikbuzz.prediction.dto;

public record PredictionStatusResponse(
        Integer innings,
        Integer over,
        boolean predictionOpen,
        boolean alreadyPredicted,
        String myPrediction
) {}