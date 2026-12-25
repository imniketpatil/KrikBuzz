package com.krikbuzz.prediction.service;

import com.krikbuzz.prediction.dto.LeaderboardEntry;
import com.krikbuzz.prediction.repository.PredictionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PredictionLeaderboardService {

    private final PredictionRepository predictionRepository;

    @Transactional(readOnly = true)
    public List<LeaderboardEntry> getLeaderboard(UUID matchId) {

        List<Object[]> results =
                predictionRepository.findLeaderboardByMatchId(matchId);

        List<LeaderboardEntry> leaderboard = new ArrayList<>();

        int rank = 1;

        for (Object[] row : results) {

            UUID userId = (UUID) row[0];
            String name = (String) row[1];
            Long points = ((Number) row[2]).longValue();

            leaderboard.add(
                    new LeaderboardEntry(
                            userId,
                            name,
                            points,
                            rank
                    )
            );

            rank++;
        }

        return leaderboard;
    }
}