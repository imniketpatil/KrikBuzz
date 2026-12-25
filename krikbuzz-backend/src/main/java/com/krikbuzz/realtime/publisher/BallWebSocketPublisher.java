package com.krikbuzz.realtime.publisher;

import com.krikbuzz.realtime.event.BallCreatedEvent;
import com.krikbuzz.realtime.handler.BallWebSocketHub;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class BallWebSocketPublisher {

    private final BallWebSocketHub webSocketHub;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleBallCreated(BallCreatedEvent event) {

        log.info(
                "Publishing ball: matchId={}, seq={}",
                event.matchId(),
                event.ballMessage().seq()
        );

        webSocketHub.broadcast(
                event.matchId(),
                event.ballMessage()
        );
    }
}