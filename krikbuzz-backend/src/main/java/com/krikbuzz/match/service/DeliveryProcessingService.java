package com.krikbuzz.match.service;

import com.krikbuzz.match.dto.DeliveryResponse;
import com.krikbuzz.match.entity.Ball;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.repository.MatchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.match.dto.DeliveryRequest;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.service.MatchState;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DeliveryProcessingService {

    private final BallRepository ballRepository;
    private final MatchRepository matchRepository;
    private final ScoringService scoringService;
    private final MatchStateManager matchStateManager;
    private final MatchStateService matchStateService;

    @Transactional
    public DeliveryResponse processDelivery(UUID matchId, DeliveryRequest request) {

        // 1. Acquire database lock and fetch match
        Match match = matchRepository.findByIdForUpdate(matchId)
                .orElseThrow(() ->
                        new RuntimeException("Match not found")
                );

        // 2. Check whether match is LIVE
        if (match.getStatus() != MatchStatus.LIVE) {
            throw new IllegalStateException(
                    "Cannot process delivery. Match is not LIVE."
            );
        }

        // 3. Retrieve current match state
        MatchState matchState = matchStateManager.getMatchState(matchId);

        // 4. Generate the next sequence number
        Long nextSeq = ballRepository
                .findTopByMatch_IdOrderBySeqDesc(matchId)
                .map(ball -> ball.getSeq() + 1)
                .orElse(1L);

        // 5. Validate delivery and calculate runs
        int totalRuns = scoringService.calculateTotalRuns(request);

        boolean legalDelivery = scoringService.isLegalDelivery(request);

        if (request.innings() != matchState.getInnings()) {
            throw new IllegalArgumentException(
                    "Delivery innings does not match current innings"
            );
        }

        int overNumber;

        if (legalDelivery) {
            overNumber = ((matchState.getLegalBalls() - 1) / 6) + 1;
        } else {
            overNumber = (matchState.getLegalBalls() / 6) + 1;
        }

        long deliveriesInOver =
                ballRepository.countByMatchIdAndInningsAndOverNumber(
                        matchId,
                        request.innings(),
                        overNumber
                );

        int deliveryInOver = (int) deliveriesInOver + 1;

        Ball ball = new Ball();

        ball.setMatch(match);
        ball.setSeq(nextSeq);

        ball.setInnings(request.innings());

        ball.setStriker(request.striker());
        ball.setNonStriker(request.nonStriker());
        ball.setBowler(request.bowler());

        ball.setBatterRuns(request.batterRuns());
        ball.setWideRuns(request.wideRuns());
        ball.setNoBallRuns(request.noBallRuns());
        ball.setByeRuns(request.byeRuns());
        ball.setLegByeRuns(request.legByeRuns());
        ball.setPenaltyRuns(request.penaltyRuns());
        ball.setCompletedRuns(request.completedRuns());

        ball.setBoundaryType(request.boundaryType());

        ball.setTotalRuns(totalRuns);
        ball.setIsLegalDelivery(legalDelivery);

        ball.setIsWicket(request.isWicket());
        ball.setWicketType(request.wicketType());
        ball.setDismissedBatter(request.dismissedBatter());

        ball.setOverNumber(overNumber);
        ball.setDeliveryInOver(deliveryInOver);

        // 7. Save delivery in PostgreSQL
        ballRepository.saveAndFlush(ball);

        Ball savedBall = ballRepository.saveAndFlush(ball);

        matchStateService.applyDelivery(matchState, request);

        return new DeliveryResponse(
                savedBall.getId(),
                nextSeq,
                request.innings(),
                overNumber,
                deliveryInOver,
                request.striker(),
                request.nonStriker(),
                request.bowler(),
                request.batterRuns(),
                totalRuns,
                legalDelivery,
                request.isWicket()
        );
    }
}