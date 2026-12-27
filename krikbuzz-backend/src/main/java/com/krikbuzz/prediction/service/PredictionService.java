
package com.krikbuzz.prediction.service;

import com.krikbuzz.auth.entity.User;
import com.krikbuzz.auth.repository.UserRepository;
import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.service.MatchState;
import com.krikbuzz.match.service.MatchStateManager;
import com.krikbuzz.prediction.dto.PredictionRequest;
import com.krikbuzz.prediction.dto.PredictionResponse;
import com.krikbuzz.prediction.dto.PredictionStatusResponse;
import com.krikbuzz.prediction.entity.Prediction;
import com.krikbuzz.prediction.entity.PredictionBucket;
import com.krikbuzz.prediction.repository.PredictionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PredictionService {

    private final PredictionRepository predictionRepository;
    private final MatchRepository matchRepository;
    private final UserRepository userRepository;
    private final BallRepository ballRepository;
    private final MatchStateManager matchStateManager;

    // Get prediction status for a selected innings and over
    @Transactional(readOnly = true)
    public PredictionStatusResponse getPredictionStatus(
            UUID matchId,
            UUID userId,
            Integer requestedInnings,
            Integer requestedOver
    ) {

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found")
                );

        if (match.getStatus() != MatchStatus.LIVE) {
            return new PredictionStatusResponse(
                    null, null, false, false, null
            );
        }

        MatchState state = matchStateManager.getMatchState(matchId);

        int innings = state.getInnings();
        int currentOver = state.getCurrentOver() + 1;

        // Only allow predictions for the active innings
        if (!requestedInnings.equals(innings)) {
            throw new IllegalArgumentException(
                    "Predictions are only allowed for the active innings"
            );
        }

        // Validate selected future over
        if (requestedOver < currentOver ||
                requestedOver > state.getTotalOvers()) {
            throw new IllegalArgumentException(
                    "Invalid prediction over"
            );
        }

        int over = requestedOver;

        // Check whether the selected over has already started
        boolean overStarted = ballRepository
                .countByMatchIdAndInningsAndOverNumber(
                        matchId,
                        innings,
                        over
                ) > 0;

        // Check whether the user already predicted for this over
        var existingPrediction =
                predictionRepository
                        .findByUser_IdAndMatch_IdAndInningsAndOverNumber(
                                userId,
                                matchId,
                                innings,
                                over
                        );

        boolean alreadyPredicted = existingPrediction.isPresent();

        boolean predictionOpen =
                !overStarted
                        && !alreadyPredicted
                        && state.getLegalBalls() < state.getTotalOvers() * 6
                        && state.getWickets() < 10;

        return new PredictionStatusResponse(
                innings,
                over,
                predictionOpen,
                alreadyPredicted,
                existingPrediction
                        .map(p -> p.getBucket().name())
                        .orElse(null)
        );
    }

    // Submit prediction
    @Transactional
    public PredictionResponse submitPrediction(
            UUID matchId,
            UUID userId,
            PredictionRequest request
    ) {

        Match match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Match not found")
                );

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        if (match.getStatus() != MatchStatus.LIVE) {
            throw new IllegalArgumentException("Match is not live");
        }

        MatchState state = matchStateManager.getMatchState(matchId);

        if (request.innings() != state.getInnings()) {
            throw new IllegalArgumentException("Invalid innings");
        }

        int currentOver = state.getCurrentOver() + 1;

        // Allow predictions for future overs only
        if (request.over() < currentOver) {
            throw new IllegalArgumentException(
                    "Cannot predict an over that has already started or completed"
            );
        }

        if (request.over() > state.getTotalOvers()) {
            throw new IllegalArgumentException("Invalid over number");
        }

        long existingBalls = ballRepository
                .countByMatchIdAndInningsAndOverNumber(
                        matchId,
                        request.innings(),
                        request.over()
                );

        if (existingBalls > 0) {
            throw new IllegalArgumentException(
                    "Prediction window for this over is closed"
            );
        }

        boolean alreadyPredicted = predictionRepository
                .existsByUser_IdAndMatch_IdAndInningsAndOverNumber(
                        userId,
                        matchId,
                        request.innings(),
                        request.over()
                );

        if (alreadyPredicted) {
            throw new IllegalArgumentException(
                    "You have already predicted for this over"
            );
        }

        PredictionBucket bucket = switch (request.bucket()) {
            case "0-5" -> PredictionBucket.ZERO_TO_FIVE;
            case "6-10" -> PredictionBucket.SIX_TO_TEN;
            case "11+" -> PredictionBucket.ELEVEN_PLUS;
            default -> throw new IllegalArgumentException(
                    "Invalid prediction bucket"
            );
        };

        Prediction prediction = new Prediction();

        prediction.setUser(user);
        prediction.setMatch(match);
        prediction.setInnings(request.innings());
        prediction.setOverNumber(request.over());
        prediction.setBucket(bucket);

        Prediction saved = predictionRepository.save(prediction);

        return new PredictionResponse(
                saved.getId(),
                matchId,
                saved.getInnings(),
                saved.getOverNumber(),
                request.bucket(),
                saved.getPoints()
        );
    }
}
