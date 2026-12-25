package com.krikbuzz.prediction.service;

import com.krikbuzz.auth.entity.User;
import com.krikbuzz.auth.repository.UserRepository;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.service.MatchState;
import com.krikbuzz.match.service.MatchStateManager;
import com.krikbuzz.prediction.dto.PredictionRequest;
import com.krikbuzz.prediction.dto.PredictionResponse;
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

        if (match.getStatus() != com.krikbuzz.common.enums.MatchStatus.LIVE) {
            throw new IllegalArgumentException("Match is not live");
        }

        MatchState state = matchStateManager.getMatchState(matchId);

        if (request.innings() != state.getInnings()) {
            throw new IllegalArgumentException("Invalid innings");
        }

        int currentOver = state.getCurrentOver() + 1;

        if (request.over() != currentOver) {
            throw new IllegalArgumentException(
                    "Predictions are only allowed for the upcoming over"
            );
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