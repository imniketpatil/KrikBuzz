
package com.krikbuzz.prediction.controller;

import com.krikbuzz.auth.security.CustomUserDetails;
import com.krikbuzz.prediction.dto.LeaderboardEntry;
import com.krikbuzz.prediction.dto.PredictionRequest;
import com.krikbuzz.prediction.dto.PredictionResponse;
import com.krikbuzz.prediction.dto.PredictionStatusResponse;
import com.krikbuzz.prediction.service.PredictionLeaderboardService;
import com.krikbuzz.prediction.service.PredictionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/matches/{matchId}/predictions")
@RequiredArgsConstructor
public class PredictionController {

    private final PredictionService predictionService;
    private final PredictionLeaderboardService predictionLeaderboardService;

    @GetMapping("/leaderboard")
    public ResponseEntity<List<LeaderboardEntry>> getLeaderboard(
            @PathVariable UUID matchId
    ) {
        return ResponseEntity.ok(
                predictionLeaderboardService.getLeaderboard(matchId)
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PredictionResponse submitPrediction(
            @PathVariable UUID matchId,
            @Valid @RequestBody PredictionRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return predictionService.submitPrediction(
                matchId,
                userDetails.getUserId(),
                request
        );
    }

    @GetMapping("/status")
    public ResponseEntity<PredictionStatusResponse> getPredictionStatus(
            @PathVariable UUID matchId,
            @RequestParam Integer innings,
            @RequestParam Integer over,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(
                predictionService.getPredictionStatus(
                        matchId,
                        userDetails.getUserId(),
                        innings,
                        over
                )
        );
    }
}
