package com.krikbuzz.match.event;

import com.krikbuzz.match.simulator.MatchSimulator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class MatchStartedEventListener {

    private final MatchSimulator matchSimulator;

    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void handleMatchStarted(MatchStartedEvent event) {

        log.info(
                "Match started successfully. Starting simulator for match: {}",
                event.matchId()
        );

        try {
            matchSimulator.startSimulation(event.matchId());

            log.info(
                    "Automatic simulation started for match: {}",
                    event.matchId()
            );

        } catch (Exception exception) {

            log.error(
                    "Failed to automatically start simulation for match: {}",
                    event.matchId(),
                    exception
            );
        }
    }
}