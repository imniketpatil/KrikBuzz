package com.krikbuzz.match.service;

import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.dto.CreateMatchRequest;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.repository.MatchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.krikbuzz.match.dto.StartMatchRequest;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchStateManager matchStateManager;

    @Transactional
    public Match createMatch(CreateMatchRequest request) {

        Match match = new Match();

        match.setTeam1Name(request.team1Name());
        match.setTeam2Name(request.team2Name());
        match.setVenue(request.venue());
        match.setScheduledAt(request.scheduledAt());
        match.setTotalOvers(request.totalOvers());

        match.setStatus(MatchStatus.UPCOMING);

        return matchRepository.save(match);
    }

    @Transactional
    public Match startMatch(UUID matchId, StartMatchRequest request) {

        Match match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        if (match.getStatus() != MatchStatus.UPCOMING) {
            throw new IllegalStateException(
                    "Only upcoming matches can be started"
            );
        }

        if (request.striker().equalsIgnoreCase(request.nonStriker())) {
            throw new IllegalArgumentException(
                    "Striker and non-striker cannot be the same player"
            );
        }

        match.setStatus(MatchStatus.LIVE);
        match.setStartedAt(LocalDateTime.now());

        matchStateManager.initializeMatch(
                matchId,
                match.getTotalOvers(),
                request.striker(),
                request.nonStriker()
        );

        MatchState matchState =
                matchStateManager.getMatchState(matchId);

        matchState.setCurrentBowler(request.bowler());

        return matchRepository.save(match);
    }

    @Transactional(readOnly = true)
    public List<Match> getAllMatches() {
        return matchRepository.findAllByOrderByScheduledAtAsc();
    }
}