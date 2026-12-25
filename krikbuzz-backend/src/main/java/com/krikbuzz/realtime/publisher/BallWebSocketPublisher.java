package com.krikbuzz.realtime.publisher;

import com.krikbuzz.realtime.event.BallCreatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class BallWebSocketPublisher {

    private final RedisEventPublisher redisEventPublisher;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleBallCreated(BallCreatedEvent event) {

        log.info(
                "Publishing ball to Redis: matchId={}, seq={}",
                event.matchId(),
                event.ballMessage().seq()
        );

        redisEventPublisher.publish(
                event.matchId(),
                "ball",
                event.ballMessage()
        );
    }
}