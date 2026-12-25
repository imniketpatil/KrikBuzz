package com.krikbuzz.prediction.service;

import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.prediction.entity.Prediction;
import com.krikbuzz.prediction.entity.PredictionBucket;
import com.krikbuzz.prediction.repository.PredictionRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PredictionScoringService {

    private final PredictionRepository predictionRepository;
    private final BallRepository ballRepository;

    @Transactional
    public void scoreOver(UUID matchId, Integer innings, Integer overNumber) {

        // 1. Calculate actual runs scored in this over
        Integer actualRuns = ballRepository.calculateTotalRunsInOver(
                matchId,
                innings,
                overNumber
        );

        // 2. Determine actual prediction bucket
        PredictionBucket actualBucket = getBucket(actualRuns);

        // 3. Get all predictions for this over
        List<Prediction> predictions =
                predictionRepository.findByMatch_IdAndInningsAndOverNumber(
                        matchId,
                        innings,
                        overNumber
                );

        // 4. Calculate points for every prediction
        for (Prediction prediction : predictions) {

            PredictionBucket predictedBucket = prediction.getBucket();

            int points = calculatePoints(predictedBucket, actualBucket);

            prediction.setPoints(points);
        }

        // 5. Save updated predictions
        predictionRepository.saveAll(predictions);
    }

    private PredictionBucket getBucket(Integer runs) {

        if (runs <= 5) {
            return PredictionBucket.ZERO_TO_FIVE;
        }

        if (runs <= 10) {
            return PredictionBucket.SIX_TO_TEN;
        }

        return PredictionBucket.ELEVEN_PLUS;
    }

    private int calculatePoints(
            PredictionBucket predicted,
            PredictionBucket actual
    ) {

        if (predicted == actual) {
            return 10;
        }

        if (
                (predicted == PredictionBucket.ZERO_TO_FIVE
                        && actual == PredictionBucket.SIX_TO_TEN)
                        ||
                        (predicted == PredictionBucket.SIX_TO_TEN
                                && actual == PredictionBucket.ZERO_TO_FIVE)
                        ||
                        (predicted == PredictionBucket.SIX_TO_TEN
                                && actual == PredictionBucket.ELEVEN_PLUS)
                        ||
                        (predicted == PredictionBucket.ELEVEN_PLUS
                                && actual == PredictionBucket.SIX_TO_TEN)
        ) {
            return 3;
        }

        return 0;
    }
}