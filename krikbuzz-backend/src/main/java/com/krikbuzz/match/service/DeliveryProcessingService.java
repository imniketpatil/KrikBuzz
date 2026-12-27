
package com.krikbuzz.match.service;

import com.krikbuzz.ai.event.InningsCompletedEvent;
import com.krikbuzz.common.enums.MatchStatus;
import com.krikbuzz.common.enums.SimulationStatus;
import com.krikbuzz.match.dto.DeliveryRequest;
import com.krikbuzz.match.dto.DeliveryResponse;
import com.krikbuzz.match.entity.Ball;
import com.krikbuzz.match.entity.Match;
import com.krikbuzz.match.event.MatchCompletedEvent;
import com.krikbuzz.match.repository.BallRepository;
import com.krikbuzz.match.repository.MatchRepository;
import com.krikbuzz.notification.event.WicketCreatedEvent;
import com.krikbuzz.prediction.event.OverCompletedEvent;
import com.krikbuzz.prediction.service.PredictionScoringService;
import com.krikbuzz.realtime.dto.BallMessage;
import com.krikbuzz.realtime.event.BallCreatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class DeliveryProcessingService {

    private final BallRepository ballRepository;
    private final MatchRepository matchRepository;
    private final ScoringService scoringService;
    private final MatchStateManager matchStateManager;
    private final MatchStateService matchStateService;
    private final InningsProgressionService inningsProgressionService;
    private final InningsTransitionService inningsTransitionService;
    private final MatchResultService matchResultService;
    private final MatchStatePersistenceService matchStatePersistenceService;
    private final ApplicationEventPublisher eventPublisher;
    private final PredictionScoringService predictionScoringService;

    // Manual delivery entry
    @Transactional
    public DeliveryResponse processDelivery(
            UUID matchId,
            DeliveryRequest request
    ) {
        return processDeliveryInternal(matchId, request, false);
    }

    // Simulator-generated delivery
    @Transactional
    public DeliveryResponse processSimulatedDelivery(
            UUID matchId,
            DeliveryRequest request
    ) {
        return processDeliveryInternal(matchId, request, true);
    }

    // Shared delivery-processing logic
    private DeliveryResponse processDeliveryInternal(
            UUID matchId,
            DeliveryRequest request,
            boolean fromSimulator
    ) {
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

        // 3. Prevent manual deliveries while simulator is running
        if (!fromSimulator &&
                match.getSimulationStatus() == SimulationStatus.RUNNING) {

            throw new IllegalStateException(
                    "Manual delivery is disabled while simulation is running."
            );
        }

        // 3. Retrieve current match state
        MatchState matchState =
                matchStateManager.getMatchState(matchId);

        // 4. Get innings and players from server-managed state
        int currentInnings = matchState.getInnings();

        String striker = matchState.getStriker();
        String nonStriker = matchState.getNonStriker();
        String bowler = matchState.getCurrentBowler();

        // Validate player state
        if (striker == null || nonStriker == null || bowler == null) {
            throw new IllegalStateException(
                    "Match player state is not properly initialized."
            );
        }

        // 5. Prevent deliveries after innings completion
        if (inningsProgressionService.isInningsComplete(matchState)) {
            throw new IllegalStateException(
                    "Cannot process delivery. Current innings is already complete."
            );
        }

        // 6. Calculate runs and delivery legality
        int totalRuns = scoringService.calculateTotalRuns(request);

        boolean legalDelivery =
                scoringService.isLegalDelivery(request);

        // 7. Prevent deliveries beyond allotted overs
        int maximumLegalBalls = match.getTotalOvers() * 6;

        if (legalDelivery &&
                matchState.getLegalBalls() >= maximumLegalBalls) {

            throw new IllegalStateException(
                    "Cannot process delivery. Maximum overs completed."
            );
        }

        // 8. Generate next sequence number
        Long nextSeq = ballRepository
                .findTopByMatch_IdOrderBySeqDesc(matchId)
                .map(ball -> ball.getSeq() + 1)
                .orElse(1L);

        // 9. Calculate over and delivery number
        int overNumber = (matchState.getLegalBalls() / 6) + 1;

        long deliveriesInOver =
                ballRepository.countByMatchIdAndInningsAndOverNumber(
                        matchId,
                        currentInnings,
                        overNumber
                );

        int deliveryInOver = (int) deliveriesInOver + 1;

        // 10. Create Ball entity
        Ball ball = new Ball();

        ball.setMatch(match);
        ball.setSeq(nextSeq);
        ball.setInnings(currentInnings);

        // Player information comes from MatchState
        ball.setStriker(striker);
        ball.setNonStriker(nonStriker);
        ball.setBowler(bowler);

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

        // Current MVP wicket handling dismisses the striker
        ball.setDismissedBatter(
                request.isWicket() ? striker : null
        );

        ball.setOverNumber(overNumber);
        ball.setDeliveryInOver(deliveryInOver);

        // 11. Save delivery in database
        Ball savedBall = ballRepository.saveAndFlush(ball);

        // 12. Update in-memory match state
        matchStateService.applyDelivery(matchState, request);

        // Check whether the current over has completed
        long legalDeliveriesInOver =
                ballRepository.countByMatchIdAndInningsAndOverNumberAndIsLegalDeliveryTrue(
                        matchId,
                        currentInnings,
                        overNumber
                );

        boolean overCompleted = legalDeliveriesInOver >= 6;

// Check whether the innings has completed
        boolean inningsCompleted =
                inningsProgressionService.isInningsComplete(matchState);

        log.info(
                "Innings completion check: matchId={}, innings={}, runs={}, wickets={}, legalBalls={}, totalOvers={}, targetRuns={}, completed={}",
                matchId,
                currentInnings,
                matchState.getTotalRuns(),
                matchState.getWickets(),
                matchState.getLegalBalls(),
                matchState.getTotalOvers(),
                matchState.getTargetRuns(),
                inningsCompleted
        );

// Score predictions when the over or innings finishes
        if (overCompleted || inningsCompleted) {

            eventPublisher.publishEvent(
                    new OverCompletedEvent(
                            matchId,
                            currentInnings,
                            overNumber
                    )
            );
        }

        log.info(
                "Delivery processed. Match: {}, Innings: {}, Score: {}/{}",
                matchId,
                currentInnings,
                matchState.getTotalRuns(),
                matchState.getWickets()
        );

        // 13. Automatically handle innings progression
        if (inningsCompleted) {

            eventPublisher.publishEvent(
                    new InningsCompletedEvent(matchId, currentInnings)
            );

            if (currentInnings == 1) {

                inningsTransitionService.startSecondInnings(match, matchState);

            } else if (inningsProgressionService.isMatchComplete(matchState)) {

                matchResultService.calculateAndSaveResult(match, matchState);

                eventPublisher.publishEvent(
                        new MatchCompletedEvent(matchId)
                );
            }
        }

        log.info(
                "Publishing InningsCompletedEvent: matchId={}, innings={}",
                matchId,
                currentInnings
        );
        // 14. Persist the latest match state in PostgreSQL
        matchStatePersistenceService.save(matchId, matchState);

        BallMessage ballMessage = new BallMessage(
                "ball",
                ball.getSeq(),
                ball.getInnings(),
                ball.getOverNumber(),
                ball.getDeliveryInOver(),
                ball.getStriker(),
                ball.getNonStriker(),
                ball.getBowler(),
                ball.getBatterRuns(),
                ball.getTotalRuns(),
                ball.getIsLegalDelivery(),
                ball.getIsWicket(),
                ball.getWicketType()
        );

        eventPublisher.publishEvent(
                new BallCreatedEvent(matchId, ballMessage)
        );

        if (Boolean.TRUE.equals(request.isWicket())) {

            eventPublisher.publishEvent(
                    new WicketCreatedEvent(
                            matchId,
                            currentInnings,
                            overNumber,
                            deliveryInOver,
                            striker,
                            bowler,
                            matchState.getTotalRuns()
                    )
            );
        }

        // 15. Return delivery response
        // Use the player and innings snapshot from before state updates.
        return new DeliveryResponse(
                savedBall.getId(),
                nextSeq,
                currentInnings,
                overNumber,
                deliveryInOver,
                striker,
                nonStriker,
                bowler,
                request.batterRuns(),
                totalRuns,
                legalDelivery,
                request.isWicket()
        );
    }
}
